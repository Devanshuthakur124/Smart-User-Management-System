const express = require('express');
const { validateRegistration, validateLogin } = require('../utils/validation');
const tempUserStore = require('../services/tempUserStore');

const router = express.Router();

// GET / - Home page
router.get('/', (req, res) => {
  res.render('index', { userCount: tempUserStore.getUserCount() });
});

// GET /register - Render registration form
router.get('/register', (req, res) => {
  res.render('register', { error: null, errors: {}, formData: {} });
});

// POST /register - Validate and store user temporarily
router.post('/register', (req, res) => {
  const { isValid, errors, sanitized } = validateRegistration(req.body);

  if (!isValid) {
    return res.status(400).render('register', {
      error: 'Please fix the highlighted validation errors.',
      errors,
      formData: { fullName: req.body.fullName, email: req.body.email, role: req.body.role },
    });
  }

  if (tempUserStore.findByEmail(sanitized.email)) {
    return res.status(409).render('register', {
      error: 'An account with this email is already registered.',
      errors: { email: 'Email is already in use.' },
      formData: { fullName: sanitized.fullName, email: sanitized.email, role: sanitized.role },
    });
  }

  const safeUser = tempUserStore.createUser(sanitized);

  return res.status(201).render('result', {
    heading: 'Registration Successful',
    message: `Welcome, ${safeUser.fullName}! Your validated account has been stored.`,
    user: safeUser,
  });
});

// GET /login - Render login form
router.get('/login', (req, res) => {
  res.render('login', { error: null, errors: {}, formData: {} });
});

// POST /login - Validate and authenticate against temp store
router.post('/login', (req, res) => {
  const { isValid, errors, sanitized } = validateLogin(req.body);

  if (!isValid) {
    return res.status(400).render('login', {
      error: 'Please provide valid login credentials.',
      errors,
      formData: { email: req.body.email },
    });
  }

  const user = tempUserStore.verifyCredentials(sanitized.email, sanitized.password);
  if (!user) {
    return res.status(401).render('login', {
      error: 'Invalid email or password.',
      errors: {},
      formData: { email: sanitized.email },
    });
  }

  return res.render('result', {
    heading: 'Login Successful',
    message: `Welcome back, ${user.fullName}!`,
    user,
  });
});

// GET /users-ssr - Render registered users table
router.get('/users-ssr', (req, res) => {
  const flash = req.query.removed ? 'User removed from temporary store.' : null;
  res.render('users-ssr', { users: tempUserStore.getAllUsersSafe(), flash });
});

// POST /users-ssr/:id/delete - Remove a user from temporary store
router.post('/users-ssr/:id/delete', (req, res) => {
  tempUserStore.deleteUserById(req.params.id);
  res.redirect('/ssr/users-ssr?removed=1');
});

module.exports = router;
