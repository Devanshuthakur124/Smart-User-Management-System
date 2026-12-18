import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OAuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const token = params.get('token');
    if (!token) {
      showToast('OAuth login failed: missing token.', 'error');
      navigate('/login', { replace: true });
      return;
    }

    localStorage.setItem('sums_token', token);
    refreshUser()
      .then(() => {
        showToast('Signed in via GitHub OAuth.', 'success');
        navigate('/dashboard', { replace: true });
      })
      .catch(() => {
        showToast('Unable to verify OAuth session.', 'error');
        navigate('/login', { replace: true });
      });
  }, [params, navigate, refreshUser, showToast]);

  return (
    <div className="auth-shell">
      <p style={{ color: 'var(--text-muted)' }}>Completing GitHub OAuth sign-in...</p>
    </div>
  );
}
