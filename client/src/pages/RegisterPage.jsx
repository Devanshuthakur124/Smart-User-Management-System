import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import BrandLogo from '../components/BrandLogo';
import { validateRegisterForm } from '../utils/validators';
import { useToast } from '../context/ToastContext';

export default function RegisterPage({ onRegister }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    const nextErrors = validateRegisterForm(next);
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateRegisterForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      await onRegister?.(values);
      showToast('Account created successfully.', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err?.message || 'Registration failed.', 'error');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card page-enter">
        <div className="auth-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <BrandLogo size={38} />
          </div>
          <h1 className="page-title">Create Account</h1>
          <p className="page-subtitle">Get started with Smart User Management System</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              name="fullName"
              type="text"
              className={`form-input ${errors.fullName ? 'invalid' : ''}`}
              placeholder="Jane Doe"
              value={values.fullName}
              onChange={handleChange}
            />
            <span className="error-text">{errors.fullName || ''}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'invalid' : ''}`}
              placeholder="jane@company.com"
              value={values.email}
              onChange={handleChange}
            />
            <span className="error-text">{errors.email || ''}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <div className="input-group">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${errors.password ? 'invalid' : ''}`}
                placeholder="Create a strong password"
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
            <PasswordStrengthMeter password={values.password} />
            <span className="error-text">{errors.password || ''}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.confirmPassword ? 'invalid' : ''}`}
              placeholder="Re-enter your password"
              value={values.confirmPassword}
              onChange={handleChange}
            />
            <span className="error-text">{errors.confirmPassword || ''}</span>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Create Account
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
