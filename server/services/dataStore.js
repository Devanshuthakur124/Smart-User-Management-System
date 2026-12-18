const crypto = require('crypto');

const users = [];
const activities = [];
let nextUserId = 1;
let nextActivityId = 1;

function hashPassword(password = 'TempPass123!') {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${key}`;
}

function toSafeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function logActivity({ userName, type = 'admin', action, description, status = 'active' }) {
  const entry = {
    id: String(nextActivityId++),
    userName,
    type,
    action,
    description,
    status,
    timestamp: new Date().toISOString(),
  };
  activities.unshift(entry);
  return entry;
}

function listUsers({ search = '', role = 'all', status = 'all' } = {}) {
  const q = search.trim().toLowerCase();
  return users
    .filter((u) => {
      const matchesQ =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = role === 'all' || u.role === role;
      const matchesStatus = status === 'all' || u.status === status;
      return matchesQ && matchesRole && matchesStatus;
    })
    .map(toSafeUser);
}

function getUserById(id) {
  const user = users.find((u) => u.id === String(id));
  return toSafeUser(user);
}

function createUser({ fullName, email, password, role = 'user', status = 'active', phone = '', location = '', bio = '' }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalizedEmail)) {
    const err = new Error('Email is already registered.');
    err.statusCode = 409;
    throw err;
  }

  const now = new Date().toISOString();
  const user = {
    id: String(nextUserId++),
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: role === 'admin' ? 'admin' : 'user',
    status: status === 'inactive' ? 'inactive' : 'active',
    phone,
    location,
    bio,
    avatarUrl: '',
    createdAt: now,
    updatedAt: now,
  };

  users.unshift(user);
  logActivity({
    userName: user.fullName,
    type: 'admin',
    action: 'User Created',
    description: `Account created for ${user.email}`,
    status: user.status,
  });

  return toSafeUser(user);
}

function updateUser(id, updates) {
  const index = users.findIndex((u) => u.id === String(id));
  if (index === -1) return null;

  const current = users[index];
  const updated = {
    ...current,
    fullName: updates.fullName !== undefined ? updates.fullName.trim() : current.fullName,
    email: updates.email !== undefined ? updates.email.trim().toLowerCase() : current.email,
    role: updates.role === 'admin' || updates.role === 'user' ? updates.role : current.role,
    status: updates.status === 'active' || updates.status === 'inactive' ? updates.status : current.status,
    phone: updates.phone !== undefined ? updates.phone : current.phone,
    location: updates.location !== undefined ? updates.location : current.location,
    bio: updates.bio !== undefined ? updates.bio : current.bio,
    avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : current.avatarUrl,
    updatedAt: new Date().toISOString(),
  };

  users[index] = updated;
  logActivity({
    userName: updated.fullName,
    type: 'profile',
    action: 'User Updated',
    description: `Updated details for ${updated.email}`,
    status: updated.status,
  });

  return toSafeUser(updated);
}

function deleteUser(id) {
  const index = users.findIndex((u) => u.id === String(id));
  if (index === -1) return false;
  const [removed] = users.splice(index, 1);
  logActivity({
    userName: removed.fullName,
    type: 'admin',
    action: 'User Deleted',
    description: `Removed account ${removed.email}`,
    status: 'inactive',
  });
  return true;
}

function getAdminStats() {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'active').length;
  const inactiveUsers = users.filter((u) => u.status === 'inactive').length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const newRegistrations = users.filter((u) => new Date(u.createdAt).getTime() >= weekAgo).length;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const countsByDay = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    countsByDay.set(days[d.getDay()], 0);
  }
  users.forEach((u) => {
    const label = days[new Date(u.createdAt).getDay()];
    if (countsByDay.has(label)) {
      countsByDay.set(label, countsByDay.get(label) + 1);
    }
  });

  const analytics = Array.from(countsByDay.entries()).map(([label, value]) => ({ label, value }));

  return {
    totalUsers,
    activeUsers,
    inactiveUsers,
    newRegistrations,
    analytics,
    recentUsers: users.slice(0, 5).map(toSafeUser),
  };
}

function listActivities(type = 'all') {
  if (type === 'all') return activities;
  return activities.filter((a) => a.type === type);
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getAdminStats,
  listActivities,
  logActivity,
};
