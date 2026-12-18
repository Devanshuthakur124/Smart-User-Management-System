const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, authorizeRoles('admin'), adminController.getStats);
router.put('/users/:id/status', protect, authorizeRoles('admin'), adminController.updateUserStatus);
router.get('/activities', protect, adminController.getActivities);
router.get('/jobs', protect, authorizeRoles('admin'), adminController.getJobs);

module.exports = router;
