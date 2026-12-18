const { getRedisClient } = require('../config/redis');

async function getCache(key) {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function setCache(key, value, ttlSeconds = 60) {
  const redis = getRedisClient();
  if (!redis) return false;
  try {
    await redis.set(key, JSON.stringify(value), { EX: ttlSeconds });
    return true;
  } catch {
    return false;
  }
}

async function deleteCache(key) {
  const redis = getRedisClient();
  if (!redis) return false;
  try {
    await redis.del(key);
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  getCache,
  setCache,
  deleteCache,
};
