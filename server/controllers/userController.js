const User = require('../models/User');
const Activity = require('../models/Activity');
const { enqueueJob } = require('../services/jobQueue');

exports.getUsers = async (req, res, next) => {
  try {
    const { search = '', role = 'all', status = 'all' } = req.query;
    const filter = {};
    if (role !== 'all') filter.role = role;
    if (status !== 'all') filter.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.json({
      success: true,
      count: users.length,
      data: users.map((u) => u.toSafeJSON()),
    });
  } catch (err) {
    return next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { fullName, email, password, role, status } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role: role === 'admin' ? 'admin' : 'user',
      status: status === 'inactive' ? 'inactive' : 'active',
    });

    await Activity.create({
      userId: req.user._id,
      userName: req.user.fullName,
      activityType: 'admin',
      action: 'User Created',
      description: `Created account for ${user.email}`,
      status: user.status,
    });
    enqueueJob('INVALIDATE_STATS_CACHE');

    return res.status(201).json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { fullName, email, role, status, phone, location, bio } = req.body;
    const updates = {};
    if (fullName !== undefined) updates.fullName = fullName.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (role === 'admin' || role === 'user') updates.role = role;
    if (status === 'active' || status === 'inactive') updates.status = status;
    if (phone !== undefined) updates.phone = phone;
    if (location !== undefined) updates.location = location;
    if (bio !== undefined) updates.bio = bio;

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Activity.create({
      userId: req.user._id,
      userName: req.user.fullName,
      activityType: 'admin',
      action: 'User Updated',
      description: `Updated user ${updated.email}`,
      status: updated.status,
    });

    return res.json({ success: true, data: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own active admin account.' });
    }
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Activity.create({
      userId: req.user._id,
      userName: req.user.fullName,
      activityType: 'admin',
      action: 'User Deleted',
      description: `Deleted user ${deleted.email}`,
      status: 'inactive',
    });
    enqueueJob('INVALIDATE_STATS_CACHE');

    return res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    return next(err);
  }
};
