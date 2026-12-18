const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { fetchGitHubProfile } = require('../services/externalApiService');
const { getCache, setCache } = require('../services/cacheService');

const router = express.Router();

router.get('/github/:username', protect, async (req, res, next) => {
  try {
    const cacheKey = `github:user:${req.params.username.trim().toLowerCase()}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json({ success: true, cached: true, data: cached });
    }

    const profile = await fetchGitHubProfile(req.params.username);
    await setCache(cacheKey, profile, 300);
    return res.json({ success: true, cached: false, data: profile });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
