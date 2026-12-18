const crypto = require('crypto');

/**
 * Attach a unique X-Request-Id and measure response duration.
 */
function requestTracker(req, res, next) {
  const requestId = crypto.randomUUID();
  const start = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const originalEnd = res.end;
  res.end = function wrappedEnd(...args) {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    if (!res.headersSent) {
      res.setHeader('X-Response-Time', `${durationMs.toFixed(2)}ms`);
    }
    return originalEnd.apply(this, args);
  };

  next();
}

module.exports = requestTracker;
