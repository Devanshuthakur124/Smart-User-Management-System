const mongoose = require('mongoose');
const crypto = require('crypto');

const externalAppSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'App name is required'],
      trim: true,
      maxlength: 60,
    },
    platform: {
      type: String,
      enum: ['web', 'mobile', 'github', 'automation', 'custom'],
      default: 'custom',
    },
    apiKey: {
      type: String,
      unique: true,
      index: true,
      default: () => `sums_app_${crypto.randomBytes(16).toString('hex')}`,
    },
    status: {
      type: String,
      enum: ['active', 'paused'],
      default: 'active',
    },
    eventCount: {
      type: Number,
      default: 0,
    },
    lastEventAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExternalApp', externalAppSchema);
