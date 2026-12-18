const crypto = require('crypto');

// Temporary in-memory store for Level 1 (replaced by MongoDB in Level 3)
const tempUsers = [];
let nextId = 1;

/**
 * Hash a password with a random 16-byte salt using scrypt.
 * @param {string} password
 * @returns {string}
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verify a plain-text password against a stored salt:hash value.
 * @param {string} password
 * @param {string} storedHash
 * @returns {boolean}
 */
function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

/**
 * Strip passwordHash before returning user objects to views or responses.
 */
function toSafeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function findByEmail(email) {
  return tempUsers.find((u) => u.email === email) || null;
}

function createUser({ fullName, email, password, role }) {
  const newUser = {
    id: nextId++,
    fullName,
    email,
    passwordHash: hashPassword(password),
    role,
    createdAt: new Date().toISOString(),
  };
  tempUsers.push(newUser);
  return toSafeUser(newUser);
}

function verifyCredentials(email, password) {
  const user = findByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }
  return toSafeUser(user);
}

function getAllUsersSafe() {
  return tempUsers.map(toSafeUser);
}

function deleteUserById(id) {
  const index = tempUsers.findIndex((u) => u.id === Number(id));
  if (index === -1) return false;
  tempUsers.splice(index, 1);
  return true;
}

function getUserCount() {
  return tempUsers.length;
}

module.exports = {
  findByEmail,
  createUser,
  verifyCredentials,
  getAllUsersSafe,
  deleteUserById,
  getUserCount,
};
