const User = require('../models/User');
const { verifyToken } = require('../utils/token');

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const token = authHeader.slice(7).trim();
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User account no longer exists.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact an administrator.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied: insufficient permissions.' });
    }
    return next();
  };
}

module.exports = {
  protect,
  authorizeRoles,
};
