import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { validateLoginForm } from '../utils/validators';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import BrandLogo from '../components/BrandLogo';
import { MoonIcon, SunIcon } from '../components/Icons';
import api, { API_ORIGIN } from '../services/api';

const GitHubMark = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [providers, setProviders] = useState({
    githubEnabled: false,
    googleEnabled: false,
  });
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  useEffect(() => {
    const errParam = searchParams.get('error');
    if (errParam && errParam.endsWith('_not_configured')) {
      setShowSetupGuide(true);
      showToast('OAuth provider credentials are not configured in .env yet.', 'error');
    }
  }, [searchParams, showToast]);

  useEffect(() => {
    api
      .get('/auth/providers')
      .then((res) =>
        setProviders(
          res.data?.data || { githubEnabled: false, googleEnabled: false, microsoftEnabled: false }
        )
      )
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) {
      const nextErrors = validateLoginForm(next);
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onLogin?.(values);
      showToast('Signed in successfully.', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err?.message || 'Unable to sign in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProviderClick = (e, enabled, label) => {
    if (!enabled) {
      e.preventDefault();
      setShowSetupGuide(true);
      showToast(`Add ${label} OAuth credentials in .env to enable ${label} login.`, 'info');
    }
  };

  return (
    <div className="auth-split">
      <aside className="auth-hero">
        <div className="auth-hero-inner">
          <BrandLogo size={40} light />
          <h2 className="auth-hero-title">Smart User Management, Simplified.</h2>
          <p className="auth-hero-copy">
            Securely manage users, roles, audit logs, and analytics from one modern SaaS workspace.
          </p>
          <ul className="auth-hero-list">
            <li>JWT &amp; bcrypt authentication with role-based access</li>
            <li>Real-time admin analytics &amp; activity audit trails</li>
            <li>Redis caching, rate limiting &amp; GitHub OAuth ready</li>
          </ul>
        </div>
      </aside>

      <main className="auth-panel">
        <button
          type="button"
          className="icon-btn auth-theme-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>

        <div className="auth-card page-enter">
          <div className="auth-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <BrandLogo size={38} />
            </div>
            <h1 className="page-title">Welcome back</h1>
            <p className="page-subtitle">Sign in to continue to your SUMS workspace</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                className={`form-input ${errors.email ? 'invalid' : ''}`}
                placeholder="you@company.com"
                value={values.email}
                onChange={handleChange}
              />
              <span className="error-text">{errors.email || ''}</span>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="input-group">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'invalid' : ''}`}
                  placeholder="Enter your password"
                  style={{ paddingRight: 56 }}
                  value={values.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <span className="error-text">{errors.password || ''}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Link to="/forgot-password" style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 500 }}>
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <a
              href={`${API_ORIGIN}/api/auth/github`}
              onClick={(e) => handleProviderClick(e, providers.githubEnabled, 'GitHub')}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              <GitHubMark />
              <span>{providers.githubEnabled ? 'Continue with GitHub' : 'GitHub (Setup Required)'}</span>
            </a>
            <a
              href={`${API_ORIGIN}/api/auth/google`}
              onClick={(e) => handleProviderClick(e, providers.googleEnabled, 'Google')}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              <span>{providers.googleEnabled ? 'Continue with Google' : 'Google (Setup Required)'}</span>
            </a>
          </div>

          {showSetupGuide && (
            <div className="auth-info-box">
              <strong>OAuth Setup:</strong> Configure <code>CLIENT_ID</code> &amp;{' '}
              <code>CLIENT_SECRET</code> in <code>.env</code> with callback{' '}
              <code>http://localhost:5000/api/auth/&lt;provider&gt;/callback</code>.
            </div>
          )}

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
