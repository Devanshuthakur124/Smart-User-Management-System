const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authController.resetPassword);

router.get('/providers', authController.getOAuthProviders);
router.get('/github', authController.githubOAuthRedirect);
router.get('/github/callback', authController.githubOAuthCallback);
router.get('/google', authController.googleOAuthRedirect);
router.get('/google/callback', authController.googleOAuthCallback);

module.exports = router;
