const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-Z\s'-]{2,60}$/;

/**
 * Validate registration form fields on the server.
 * @param {Object} payload
 * @returns {{ isValid: boolean, errors: Record<string, string>, sanitized: Object }}
 */
function validateRegistration(payload = {}) {
  const errors = {};
  const fullName = typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';
  const confirmPassword = typeof payload.confirmPassword === 'string' ? payload.confirmPassword : '';
  const role = payload.role === 'admin' ? 'admin' : 'user';

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName = 'Full name must be 2-60 characters (letters, spaces, hyphens, or apostrophes).';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else {
    const missing = [];
    if (password.length < 8) missing.push('at least 8 characters');
    if (!/[A-Z]/.test(password)) missing.push('1 uppercase letter');
    if (!/[a-z]/.test(password)) missing.push('1 lowercase letter');
    if (!/[0-9]/.test(password)) missing.push('1 number');

    if (missing.length > 0) {
      errors.password = `Password must contain ${missing.join(', ')}.`;
    }
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { fullName, email, password, role },
  };
}

/**
 * Validate login form fields on the server.
 * @param {Object} payload
 * @returns {{ isValid: boolean, errors: Record<string, string>, sanitized: Object }}
 */
function validateLogin(payload = {}) {
  const errors = {};
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { email, password },
  };
}

module.exports = {
  validateRegistration,
  validateLogin,
};
