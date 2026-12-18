const express = require('express');
const trackerController = require('../controllers/trackerController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public webhook endpoint authenticated via x-app-key header
router.post('/ingest', trackerController.ingestEvent);

// Authenticated app & event management
router.use(protect);
router.get('/apps', trackerController.listApps);
router.post('/apps', trackerController.createApp);
router.put('/apps/:id/toggle', trackerController.toggleAppStatus);
router.delete('/apps/:id', trackerController.deleteApp);
router.get('/events', trackerController.listEvents);
router.post('/events/test/:appId', trackerController.sendTestEvent);

module.exports = router;
