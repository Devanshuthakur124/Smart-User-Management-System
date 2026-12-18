const ExternalApp = require('../models/ExternalApp');
const ExternalEvent = require('../models/ExternalEvent');

exports.listApps = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { ownerId: req.user._id };
    const apps = await ExternalApp.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: apps });
  } catch (err) {
    next(err);
  }
};

exports.createApp = async (req, res, next) => {
  try {
    const { name, platform } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'App name is required.' });
    }
    const app = await ExternalApp.create({
      ownerId: req.user._id,
      name: name.trim(),
      platform: platform || 'custom',
    });
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
};

exports.toggleAppStatus = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, ownerId: req.user._id };
    const app = await ExternalApp.findOne(query);
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found.' });
    }
    app.status = app.status === 'active' ? 'paused' : 'active';
    await app.save();
    res.json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
};

exports.deleteApp = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, ownerId: req.user._id };
    const deleted = await ExternalApp.findOneAndDelete(query);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'App not found.' });
    }
    await ExternalEvent.deleteMany({ appId: deleted._id });
    res.json({ success: true, message: 'App and its events removed.' });
  } catch (err) {
    next(err);
  }
};

exports.listEvents = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { ownerId: req.user._id };
    if (req.query.appId && req.query.appId !== 'all') {
      filter.appId = req.query.appId;
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    const events = await ExternalEvent.find(filter).sort({ timestamp: -1 }).limit(100).lean();
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
};

exports.sendTestEvent = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.appId }
      : { _id: req.params.appId, ownerId: req.user._id };
    const app = await ExternalApp.findOne(query);
    if (!app) {
      return res.status(404).json({ success: false, message: 'App not found.' });
    }

    const event = await ExternalEvent.create({
      appId: app._id,
      ownerId: app.ownerId,
      appName: app.name,
      platform: app.platform,
      eventType: 'sync_check',
      title: `Test heartbeat received from ${app.name}`,
      status: 'success',
      metadata: { source: 'dashboard-test' },
    });

    app.eventCount += 1;
    app.lastEventAt = event.timestamp;
    await app.save();

    res.status(201).json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

/**
 * Public Webhook Ingestion Endpoint for any external app.
 * Authenticates via `x-app-key` header.
 */
exports.ingestEvent = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-app-key'];
    if (!apiKey) {
      return res.status(401).json({ success: false, message: 'Missing x-app-key header.' });
    }

    const app = await ExternalApp.findOne({ apiKey: String(apiKey).trim() });
    if (!app) {
      return res.status(401).json({ success: false, message: 'Invalid x-app-key.' });
    }
    if (app.status !== 'active') {
      return res.status(403).json({ success: false, message: 'App tracking is currently paused.' });
    }

    const { eventType = 'work_update', title, status = 'info', metadata = {} } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Event title is required.' });
    }

    const event = await ExternalEvent.create({
      appId: app._id,
      ownerId: app.ownerId,
      appName: app.name,
      platform: app.platform,
      eventType: String(eventType).trim().slice(0, 40),
      title: String(title).trim().slice(0, 140),
      status: ['success', 'info', 'warning', 'error'].includes(status) ? status : 'info',
      metadata,
    });

    app.eventCount += 1;
    app.lastEventAt = event.timestamp;
    await app.save();

    res.status(201).json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};
