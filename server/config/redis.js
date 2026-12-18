const { createClient } = require('redis');

let client = null;
let isReady = false;

async function connectRedis() {
  const url = process.env.REDIS_URL;
  if (!url) {
    console.log('Redis URL not set; running with caching disabled.');
    return null;
  }

  client = createClient({
    url,
    socket: {
      reconnectStrategy: (retries) => (retries > 3 ? false : Math.min(retries * 200, 1000)),
    },
  });

  client.on('ready', () => {
    isReady = true;
    console.log('Redis connected');
  });

  client.on('error', (err) => {
    isReady = false;
    console.warn('Redis unavailable (falling back gracefully):', err.message);
  });

  try {
    await client.connect();
  } catch (err) {
    isReady = false;
    console.warn('Redis initial connect skipped:', err.message);
  }
  return client;
}

function getRedisClient() {
  return isReady ? client : null;
}

module.exports = {
  connectRedis,
  getRedisClient,
};
