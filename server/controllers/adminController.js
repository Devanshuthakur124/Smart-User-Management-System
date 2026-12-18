const User = require('../models/User');
const Activity = require('../models/Activity');
const { getCache, setCache } = require('../services/cacheService');
const { enqueueJob, getJobHistory } = require('../services/jobQueue');

exports.getStats = async (req, res, next) => {
  try {
    const cached = await getCache('admin:stats');
    if (cached) {
      return res.json({ success: true, cached: true, data: cached });
    }

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [totalUsers, activeUsers, inactiveUsers, newRegistrations, recentUsers, recentWeekUsers] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ status: 'active' }),
        User.countDocuments({ status: 'inactive' }),
        User.countDocuments({ createdAt: { $gte: weekAgo } }),
        User.find().sort({ createdAt: -1 }).limit(5).select('-profilePicture'),
        User.find({ createdAt: { $gte: weekAgo } }).select('createdAt').lean(),
      ]);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const countsByDay = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      countsByDay.set(days[d.getDay()], 0);
    }
    recentWeekUsers.forEach((u) => {
      const label = days[new Date(u.createdAt).getDay()];
      if (countsByDay.has(label)) {
        countsByDay.set(label, countsByDay.get(label) + 1);
      }
    });

    const analytics = Array.from(countsByDay.entries()).map(([label, value]) => ({ label, value }));
    const payload = {
      totalUsers,
      activeUsers,
      inactiveUsers,
      newRegistrations,
      analytics,
      recentUsers: recentUsers.map((u) => u.toSafeJSON()),
    };

    await setCache('admin:stats', payload, 60);

    return res.json({
      success: true,
      cached: false,
      data: payload,
    });
  } catch (err) {
    return next(err);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (status !== 'active' && status !== 'inactive') {
      return res.status(400).json({ success: false, message: 'Status must be active or inactive.' });
    }
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Activity.create({
      userId: req.user._id,
      userName: req.user.fullName,
      activityType: 'admin',
      action: 'Status Updated',
      description: `Set ${updated.email} to ${status}`,
      status,
    });

    enqueueJob('INVALIDATE_STATS_CACHE');

    return res.json({ success: true, data: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};

exports.getActivities = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.userId = req.user._id;
    }
    if (req.query.type && req.query.type !== 'all') {
      filter.activityType = req.query.type;
    }

    const docs = await Activity.find(filter).sort({ timestamp: -1 }).limit(50);
    const data = docs.map((d) => ({
      id: d._id.toString(),
      userName: d.userName,
      type: d.activityType,
      action: d.action,
      description: d.description,
      status: d.status,
      timestamp: d.timestamp,
    }));

    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
};

exports.getJobs = (req, res) => {
  res.json({ success: true, data: getJobHistory() });
};
