import { useState } from 'react';
import { Link } from 'react-router-dom';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import BrandLogo from '../components/BrandLogo';
import { evaluatePasswordStrength } from '../utils/validators';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    try {
      const res = await authService.forgotPassword(email.trim());
      if (res.resetToken) {
        setToken(res.resetToken);
      }
      setStep(2);
      showToast(res.message, 'info');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const { checks } = evaluatePasswordStrength(newPassword);
    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (!checks.length || !checks.upper || !checks.lower || !checks.number) {
      setError('Password must meet complexity requirements.');
      return;
    }
    setError('');
    try {
      await authService.resetPassword({ token: token.trim(), newPassword });
      showToast('Password updated. You can now sign in.', 'success');
      setStep(3);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card page-enter">
        <div className="auth-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <BrandLogo size={38} />
          </div>
          <h1 className="page-title">Reset Password</h1>
          <p className="page-subtitle">Recover access to your SUMS account</p>
        </div>

        {step === 1 && (
          <form onSubmit={handleRequestReset} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="fp-email">Registered Email</label>
              <input
                id="fp-email"
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <span className="error-text">{error}</span>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Request Reset Token
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="fp-token">Reset Token</label>
              <input
                id="fp-token"
                type="text"
                className="form-input"
                placeholder="Paste reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="fp-new-pass">New Password</label>
              <input
                id="fp-new-pass"
                type="password"
                className="form-input"
                placeholder="Enter new strong password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <PasswordStrengthMeter password={newPassword} />
              <span className="error-text">{error}</span>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Update Password
            </button>
          </form>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              Your password has been reset successfully.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
              Return to Sign In
            </Link>
          </div>
        )}

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem' }}>
          <Link to="/login" style={{ color: 'var(--accent)' }}>Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
