const mongoose = require('mongoose');

const externalEventSchema = new mongoose.Schema({
  appId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ExternalApp',
    required: true,
    index: true,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  appName: {
    type: String,
    required: true,
    trim: true,
  },
  platform: {
    type: String,
    default: 'custom',
  },
  eventType: {
    type: String,
    required: true,
    trim: true,
    maxlength: 40,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 140,
  },
  status: {
    type: String,
    enum: ['success', 'info', 'warning', 'error'],
    default: 'info',
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('ExternalEvent', externalEventSchema);
