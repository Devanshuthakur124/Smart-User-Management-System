const User = require('../models/User');
const Activity = require('../models/Activity');

exports.getProfile = async (req, res) => {
  res.json({ success: true, data: req.user.toSafeJSON() });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { fullName, email, phone, location, bio, profilePicture, avatarUrl, preferences } = req.body;
    const updates = {};
    if (fullName !== undefined) updates.fullName = fullName.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (phone !== undefined) updates.phone = phone;
    if (location !== undefined) updates.location = location;
    if (bio !== undefined) updates.bio = bio;
    if (profilePicture !== undefined || avatarUrl !== undefined) {
      updates.profilePicture = profilePicture ?? avatarUrl;
    }
    if (preferences && typeof preferences === 'object') {
      updates.preferences = {
        securityAlerts: Boolean(preferences.securityAlerts),
        weeklyDigest: Boolean(preferences.weeklyDigest),
      };
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    await Activity.create({
      userId: updated._id,
      userName: updated.fullName,
      activityType: 'profile',
      action: 'Profile Updated',
      description: 'Updated personal profile information',
      status: updated.status,
    });

    return res.json({ success: true, data: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    await Activity.create({
      userId: user._id,
      userName: user.fullName,
      activityType: 'profile',
      action: 'Password Changed',
      description: 'Updated account password',
      status: user.status,
    });

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
};

exports.unlinkProvider = async (req, res, next) => {
  try {
    const provider = String(req.params.provider || '').toLowerCase();
    if (!['github', 'google'].includes(provider)) {
      return res.status(400).json({ success: false, message: 'Unsupported OAuth provider.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.linkedAccounts = user.linkedAccounts.filter((a) => a.provider !== provider);
    await user.save({ validateBeforeSave: false });

    await Activity.create({
      userId: user._id,
      userName: user.fullName,
      activityType: 'profile',
      action: 'Account Unlinked',
      description: `Unlinked ${provider} account`,
      status: user.status,
    });

    return res.json({ success: true, data: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
};
