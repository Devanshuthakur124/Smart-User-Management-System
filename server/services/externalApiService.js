/**
 * Fetch public GitHub user profile using native fetch with timeout and error handling.
 * Optional GITHUB_TOKEN from environment variables increases rate limits.
 * @param {string} username
 */
async function fetchGitHubProfile(username) {
  const cleanUsername = encodeURIComponent(String(username || '').trim());
  if (!cleanUsername) {
    const err = new Error('GitHub username is required.');
    err.statusCode = 400;
    throw err;
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'SUMS-App',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(`https://api.github.com/users/${cleanUsername}`, {
    headers,
    signal: AbortSignal.timeout(5000),
  });

  if (response.status === 404) {
    const err = new Error('GitHub user not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!response.ok) {
    const err = new Error(`External GitHub API error (${response.status}).`);
    err.statusCode = 502;
    throw err;
  }

  const data = await response.json();
  return {
    login: data.login,
    name: data.name || data.login,
    avatarUrl: data.avatar_url,
    bio: data.bio || '',
    publicRepos: data.public_repos,
    followers: data.followers,
    profileUrl: data.html_url,
  };
}

/**
 * Exchange GitHub OAuth authorization code for an access token and user info.
 * Credentials are read strictly from environment variables.
 * @param {string} code
 */
async function exchangeGitHubOAuthCode(code) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const err = new Error('GitHub OAuth credentials are not configured.');
    err.statusCode = 501;
    throw err;
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
    signal: AbortSignal.timeout(5000),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    const err = new Error(tokenData.error_description || 'Failed to exchange OAuth code.');
    err.statusCode = 401;
    throw err;
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'SUMS-App',
    },
    signal: AbortSignal.timeout(5000),
  });
  const ghUser = await userRes.json();

  let email = ghUser.email;
  if (!email) {
    const emailsRes = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'User-Agent': 'SUMS-App',
      },
      signal: AbortSignal.timeout(5000),
    });
    const emails = await emailsRes.json();
    const primary = Array.isArray(emails) ? emails.find((e) => e.primary) || emails[0] : null;
    email = primary?.email;
  }

  return {
    providerId: String(ghUser.id),
    fullName: ghUser.name || ghUser.login,
    email,
    avatarUrl: ghUser.avatar_url || '',
  };
}

/**
 * Exchange Google OAuth authorization code for an access token and user profile.
 * @param {string} code
 * @param {string} redirectUri
 */
async function exchangeGoogleOAuthCode(code, redirectUri) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    const err = new Error('Google OAuth credentials are not configured.');
    err.statusCode = 501;
    throw err;
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(5000),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    const err = new Error(tokenData.error_description || 'Failed to exchange Google OAuth code.');
    err.statusCode = 401;
    throw err;
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
    signal: AbortSignal.timeout(5000),
  });
  const gUser = await userRes.json();

  return {
    providerId: String(gUser.id),
    fullName: gUser.name || gUser.email,
    email: gUser.email,
    avatarUrl: gUser.picture || '',
  };
}

module.exports = {
  fetchGitHubProfile,
  exchangeGitHubOAuthCode,
  exchangeGoogleOAuthCode,
};
