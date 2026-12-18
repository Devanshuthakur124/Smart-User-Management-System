const crypto = require('crypto');

const queue = [];
const history = [];
let processing = false;

const handlers = {
  WELCOME_USER: async (payload) => {
    // Non-blocking post-registration hook (e.g., welcome notification / audit)
    return { notified: payload.email, at: new Date().toISOString() };
  },
  INVALIDATE_STATS_CACHE: async () => {
    const { deleteCache } = require('./cacheService');
    await deleteCache('admin:stats');
    return { invalidated: 'admin:stats' };
  },
};

async function processNext() {
  if (processing || queue.length === 0) return;
  processing = true;

  const job = queue.shift();
  job.status = 'processing';
  job.startedAt = new Date().toISOString();

  try {
    const handler = handlers[job.type];
    if (!handler) throw new Error(`Unknown job type: ${job.type}`);
    job.result = await handler(job.payload);
    job.status = 'completed';
  } catch (err) {
    job.attempts += 1;
    if (job.attempts < job.maxAttempts) {
      job.status = 'retrying';
      queue.push(job);
    } else {
      job.status = 'failed';
      job.error = err.message;
    }
  } finally {
    job.finishedAt = new Date().toISOString();
    history.unshift({ ...job });
    if (history.length > 50) history.pop();
    processing = false;
    if (queue.length > 0) setImmediate(processNext);
  }
}

/**
 * Enqueue an asynchronous background job.
 * @param {string} type
 * @param {Object} payload
 */
function enqueueJob(type, payload = {}) {
  const job = {
    id: crypto.randomUUID(),
    type,
    payload,
    status: 'queued',
    attempts: 0,
    maxAttempts: 3,
    createdAt: new Date().toISOString(),
  };
  queue.push(job);
  setImmediate(processNext);
  return job;
}

function getJobHistory() {
  return history;
}

module.exports = {
  enqueueJob,
  getJobHistory,
};
