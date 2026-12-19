const crypto = require('crypto');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { signToken, verifyToken } = require('../utils/token');
const {
  exchangeGitHubOAuthCode,
  exchangeGoogleOAuthCode,
} = require('../services/externalApiService');
const { enqueueJob } = require('../services/jobQueue');

async function recordActivity(user, activityType, action, description) {
  await Activity.create({
    userId: user._id,
    userName: user.fullName,
    activityType,
    action,
    description,
    status: user.status,
  });
}

exports.register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const isFirstUser = (await User.countDocuments()) === 0;
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role: isFirstUser ? 'admin' : 'user',
    });

    recordActivity(user, 'auth', 'Registered', `Created account (${user.role})`).catch(() => {});
    enqueueJob('WELCOME_USER', { email: user.email, fullName: user.fullName });
    enqueueJob('INVALIDATE_STATS_CACHE');
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      token,
      data: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact an administrator.' });
    }

    recordActivity(user, 'auth', 'Signed In', 'Authenticated via JWT').catch(() => {});
    const token = signToken(user);

    return res.json({
      success: true,
      token,
      data: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    await recordActivity(req.user, 'auth', 'Signed Out', 'User logged out');
    return res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, data: req.user.toSafeJSON() });
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.json({ success: true, message: 'If an account exists, a reset token has been generated.' });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const payload = {
      success: true,
      message: 'Password reset token generated (expires in 15 minutes).',
    };
    if (process.env.NODE_ENV !== 'production') {
      payload.resetToken = rawToken;
    }

    return res.json(payload);
  } catch (err) {
    return next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or expired.' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await recordActivity(user, 'auth', 'Password Reset', 'Reset password via token');
    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
};

exports.getOAuthProviders = (req, res) => {
  res.json({
    success: true,
    data: {
      githubEnabled: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
      googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    },
  });
};

function createOAuthState(req) {
  const { linkToken } = req.query;
  if (!linkToken) return '';
  try {
    const decoded = verifyToken(String(linkToken));
    return signToken({ _id: decoded.sub, role: 'link' });
  } catch {
    return '';
  }
}

const PROD_URL = 'https://smart-user-management-system-mjbu.onrender.com';

function getOriginFromReq(req) {
  const host = req?.get?.('host');
  if (!host) return null;
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  return `${proto}://${host}`;
}

function isLocalUrl(url = '') {
  return url.includes('localhost') || url.includes('127.0.0.1');
}

function getClientUrl(req) {
  const reqOrigin = getOriginFromReq(req);
  const envUrl = process.env.CLIENT_URL;
  if (reqOrigin && !isLocalUrl(reqOrigin)) {
    if (!envUrl || isLocalUrl(envUrl)) return reqOrigin;
  }
  if (envUrl) return envUrl;
  return process.env.NODE_ENV === 'production' ? PROD_URL : 'http://localhost:5173';
}

function getCallbackUrl(req, provider) {
  const reqOrigin = getOriginFromReq(req);
  const envKey = `${provider.toUpperCase()}_CALLBACK_URL`;
  const envUrl = process.env[envKey];
  if (reqOrigin && !isLocalUrl(reqOrigin)) {
    if (!envUrl || isLocalUrl(envUrl)) return `${reqOrigin}/api/auth/${provider}/callback`;
  }
  if (envUrl) return envUrl;
  const base = process.env.NODE_ENV === 'production' ? PROD_URL : 'http://localhost:5000';
  return `${base}/api/auth/${provider}/callback`;
}

async function resolveOAuthCallback(provider, profile, stateToken, req, res) {
  const clientUrl = getClientUrl(req);
  const normalizedEmail = (profile.email || '').trim().toLowerCase();

  if (stateToken) {
    try {
      const state = verifyToken(stateToken);
      if (state.role === 'link' && state.sub) {
        const alreadyLinkedElsewhere = await User.findOne({
          _id: { $ne: state.sub },
          'linkedAccounts.provider': provider,
          'linkedAccounts.providerId': profile.providerId,
        });
        if (alreadyLinkedElsewhere) {
          return res.redirect(`${clientUrl}/profile?error=provider_already_linked`);
        }

        const targetUser = await User.findById(state.sub);
        if (!targetUser) {
          return res.redirect(`${clientUrl}/login?error=user_not_found`);
        }

        const existingIdx = targetUser.linkedAccounts.findIndex((a) => a.provider === provider);
        const entry = {
          provider,
          providerId: profile.providerId,
          email: normalizedEmail,
          linkedAt: new Date(),
        };
        if (existingIdx >= 0) {
          targetUser.linkedAccounts[existingIdx] = entry;
        } else {
          targetUser.linkedAccounts.push(entry);
        }
        await targetUser.save({ validateBeforeSave: false });
        recordActivity(targetUser, 'profile', 'Account Linked', `Linked ${provider} account`).catch(() => {});
        return res.redirect(`${clientUrl}/profile?linked=${provider}`);
      }
    } catch {
      // Invalid state falls back to normal login
    }
  }

  if (!normalizedEmail) {
    return res.redirect(`${clientUrl}/login?error=oauth_missing_email`);
  }

  let user = await User.findOne({
    $or: [
      { 'linkedAccounts.provider': provider, 'linkedAccounts.providerId': profile.providerId },
      { email: normalizedEmail },
    ],
  });

  if (!user) {
    const isFirstUser = (await User.countDocuments()) === 0;
    user = await User.create({
      fullName: profile.fullName,
      email: normalizedEmail,
      password: crypto.randomBytes(24).toString('hex'),
      profilePicture: profile.avatarUrl || '',
      role: isFirstUser ? 'admin' : 'user',
      linkedAccounts: [
        {
          provider,
          providerId: profile.providerId,
          email: normalizedEmail,
          linkedAt: new Date(),
        },
      ],
    });
  } else if (!user.linkedAccounts.some((a) => a.provider === provider)) {
    user.linkedAccounts.push({
      provider,
      providerId: profile.providerId,
      email: normalizedEmail,
      linkedAt: new Date(),
    });
    await user.save({ validateBeforeSave: false });
  }

  recordActivity(user, 'auth', 'OAuth Sign In', `Authenticated via ${provider}`).catch(() => {});
  const token = signToken(user);
  return res.redirect(`${clientUrl}/oauth-callback?token=${encodeURIComponent(token)}`);
}

exports.githubOAuthRedirect = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const callbackUrl = getCallbackUrl(req, 'github');
  const clientUrl = getClientUrl(req);

  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/login?error=github_not_configured`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: 'read:user user:email',
  });
  const state = createOAuthState(req);
  if (state) params.set('state', state);

  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

exports.githubOAuthCallback = async (req, res, next) => {
  try {
    const { code, state } = req.query;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Missing OAuth authorization code.' });
    }
    const profile = await exchangeGitHubOAuthCode(code);
    return resolveOAuthCallback('github', profile, state, req, res);
  } catch (err) {
    return next(err);
  }
};

exports.googleOAuthRedirect = (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackUrl = getCallbackUrl(req, 'google');
  const clientUrl = getClientUrl(req);

  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/login?error=google_not_configured`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });
  const state = createOAuthState(req);
  if (state) params.set('state', state);

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

exports.googleOAuthCallback = async (req, res, next) => {
  try {
    const { code, state } = req.query;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Missing OAuth authorization code.' });
    }
    const callbackUrl = getCallbackUrl(req, 'google');
    const profile = await exchangeGoogleOAuthCode(code, callbackUrl);
    return resolveOAuthCallback('google', profile, state, req, res);
  } catch (err) {
    return next(err);
  }
};
