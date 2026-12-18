const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-Z\s'-]{2,60}$/;
const PHONE_REGEX = /^$|^[+]?[\d\s()-]{7,20}$/;

export function evaluatePasswordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  let score = 0;
  let label = 'Too weak';

  if (password.length > 0) {
    if (passedCount <= 2) {
      score = 1;
      label = 'Weak';
    } else if (passedCount === 3) {
      score = 2;
      label = 'Fair';
    } else if (passedCount === 4) {
      score = 3;
      label = 'Good';
    } else {
      score = 4;
      label = 'Strong';
    }
  }

  return { score, label, checks };
}

export function validateRegisterForm(values) {
  const errors = {};
  const fullName = (values.fullName || '').trim();
  const email = (values.email || '').trim();
  const password = values.password || '';
  const confirmPassword = values.confirmPassword || '';

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (!NAME_REGEX.test(fullName)) {
    errors.fullName = 'Use 2-60 letters, spaces, hyphens, or apostrophes.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const { checks } = evaluatePasswordStrength(password);
  if (!password) {
    errors.password = 'Password is required.';
  } else if (!checks.length || !checks.upper || !checks.lower || !checks.number) {
    errors.password = 'Include 8+ chars, uppercase, lowercase, and a number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginForm(values) {
  const errors = {};
  const email = (values.email || '').trim();
  const password = values.password || '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateProfileForm(values) {
  const errors = {};
  const fullName = (values.fullName || '').trim();
  const email = (values.email || '').trim();
  const phone = (values.phone || '').trim();

  if (!fullName || !NAME_REGEX.test(fullName)) {
    errors.fullName = 'Full name must be 2-60 valid characters.';
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Enter a valid phone number (7-20 digits).';
  }
  return errors;
}

export function validatePasswordChangeForm(values) {
  const errors = {};
  if (!values.currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }
  const { checks } = evaluatePasswordStrength(values.newPassword || '');
  if (!values.newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (!checks.length || !checks.upper || !checks.lower || !checks.number) {
    errors.newPassword = 'Include 8+ chars, uppercase, lowercase, and a number.';
  }
  if (values.confirmNewPassword !== values.newPassword) {
    errors.confirmNewPassword = 'Passwords do not match.';
  }
  return errors;
}
