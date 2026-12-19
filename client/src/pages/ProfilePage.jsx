import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import { validatePasswordChangeForm, validateProfileForm } from '../utils/validators';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { API_ORIGIN } from '../services/api';

const PROVIDERS = [
  { id: 'github', label: 'GitHub', key: 'githubEnabled' },
  { id: 'google', label: 'Google', key: 'googleEnabled' },
];

export default function ProfilePage({ user, onUpdateProfile, onChangePassword, onUnlinkProvider, onRefreshUser }) {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('details');
  const [providerStatus, setProviderStatus] = useState({
    githubEnabled: false,
    googleEnabled: false,
  });
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    avatarUrl: user?.profilePicture || user?.avatarUrl || '',
  });
  const [profileErrors, setProfileErrors] = useState({});

  useEffect(() => {
    userService
      .getOAuthProviders()
      .then((res) => setProviderStatus(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const linked = searchParams.get('linked');
    const err = searchParams.get('error');
    if (linked) {
      showToast(`Connected ${linked} account successfully.`, 'success');
      onRefreshUser?.();
      setSearchParams({}, { replace: true });
    } else if (err === 'provider_already_linked') {
      showToast('This external account is already linked to another SUMS user.', 'error');
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, showToast, onRefreshUser]);

  const handleLinkProvider = (providerId, isConfigured) => {
    if (!isConfigured) {
      showToast(`Add ${providerId.toUpperCase()} OAuth credentials in .env to link ${providerId}.`, 'info');
      return;
    }
    const token = localStorage.getItem('sums_token') || '';
    window.location.href = `${API_ORIGIN}/api/auth/${providerId}?linkToken=${encodeURIComponent(token)}`;
  };

  const handleUnlink = async (providerId) => {
    try {
      await onUnlinkProvider?.(providerId);
      showToast(`Unlinked ${providerId} account.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Unable to unlink account.', 'error');
    }
  };

  useEffect(() => {
    if (!user) return;
    setProfile({
      fullName: user.fullName || '',
      email: user.email || '',
      phone: user.phone || '',
      location: user.location || '',
      bio: user.bio || '',
      avatarUrl: user.profilePicture || user.avatarUrl || '',
    });
  }, [user]);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [ghUsername, setGhUsername] = useState('');
  const [ghProfile, setGhProfile] = useState(null);
  const [ghLoading, setGhLoading] = useState(false);

  const handleLookupGitHub = async (e) => {
    e.preventDefault();
    if (!ghUsername.trim()) return;
    setGhLoading(true);
    try {
      const data = await userService.fetchGitHubProfile(ghUsername.trim());
      setGhProfile(data);
    } catch (err) {
      setGhProfile(null);
      showToast(err.message, 'error');
    } finally {
      setGhLoading(false);
    }
  };

  const completionPct = useMemo(() => {
    const fields = [profile.fullName, profile.email, profile.phone, profile.location, profile.bio, profile.avatarUrl];
    const filled = fields.filter((v) => String(v || '').trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Profile image must be under 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        setProfile((prev) => ({ ...prev, avatarUrl: compressed }));
        showToast('Profile picture ready. Click Save Changes to persist.', 'info');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = validateProfileForm(profile);
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await onUpdateProfile?.(profile);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err?.message || 'Unable to update profile.', 'error');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = validatePasswordChangeForm(passwords);
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await onChangePassword?.(passwords);
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      showToast('Password changed successfully.', 'success');
    } catch (err) {
      showToast(err?.message || 'Unable to change password.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal details, avatar, and account security.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>Profile Completion</span>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{completionPct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${completionPct}%` }} />
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Complete your phone, location, bio, and profile picture to reach 100%.
        </span>
      </div>

      <div className="card">
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Personal Information
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            Change Password
          </button>
        </div>

        {activeTab === 'details' ? (
          <form onSubmit={handleProfileSubmit} noValidate>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt="Profile avatar"
                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div className="avatar-circle" style={{ width: 64, height: 64, fontSize: '1.2rem' }}>
                  {(profile.fullName || 'U').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <label className="btn btn-secondary btn-sm" htmlFor="avatar-upload">
                  Upload Picture
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  PNG or JPG up to 2 MB
                </div>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  className={`form-input ${profileErrors.fullName ? 'invalid' : ''}`}
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                />
                <span className="error-text">{profileErrors.fullName || ''}</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prof-email">Email Address</label>
                <input
                  id="prof-email"
                  type="email"
                  className={`form-input ${profileErrors.email ? 'invalid' : ''}`}
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
                <span className="error-text">{profileErrors.email || ''}</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                <input
                  id="prof-phone"
                  className={`form-input ${profileErrors.phone ? 'invalid' : ''}`}
                  placeholder="+1 (555) 123-4567"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
                <span className="error-text">{profileErrors.phone || ''}</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prof-location">Location</label>
                <input
                  id="prof-location"
                  className="form-input"
                  placeholder="City, Country"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-bio">Bio</label>
              <textarea
                id="prof-bio"
                rows={3}
                className="form-input"
                placeholder="Tell us about your role..."
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        ) : (
          <form onSubmit={handlePasswordSubmit} style={{ maxWidth: 460 }} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="cur-pass">Current Password</label>
              <input
                id="cur-pass"
                type="password"
                className={`form-input ${passwordErrors.currentPassword ? 'invalid' : ''}`}
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              />
              <span className="error-text">{passwordErrors.currentPassword || ''}</span>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="new-pass">New Password</label>
              <input
                id="new-pass"
                type="password"
                className={`form-input ${passwordErrors.newPassword ? 'invalid' : ''}`}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
              <PasswordStrengthMeter password={passwords.newPassword} />
              <span className="error-text">{passwordErrors.newPassword || ''}</span>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="conf-new-pass">Confirm New Password</label>
              <input
                id="conf-new-pass"
                type="password"
                className={`form-input ${passwordErrors.confirmNewPassword ? 'invalid' : ''}`}
                value={passwords.confirmNewPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmNewPassword: e.target.value })}
              />
              <span className="error-text">{passwordErrors.confirmNewPassword || ''}</span>
            </div>

            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Connected Accounts</h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Link external OAuth providers to sign in across platforms with one SUMS account.
            </span>
          </div>
        </div>

        <div className="recent-list">
          {PROVIDERS.map((p) => {
            const linked = (user?.linkedAccounts || []).find((a) => a.provider === p.id);
            const isConfigured = Boolean(providerStatus[p.key]);
            return (
              <div className="recent-item" key={p.id}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{p.label}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {linked
                      ? `Connected${linked.email ? ` as ${linked.email}` : ''}`
                      : isConfigured
                      ? 'Not connected'
                      : 'Setup required in .env'}
                  </div>
                </div>
                {linked ? (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleUnlink(p.id)}
                  >
                    Unlink
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleLinkProvider(p.id, isConfigured)}
                  >
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <h3 className="card-title">External API Integration: GitHub Developer Lookup</h3>
        </div>
        <form onSubmit={handleLookupGitHub} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: 260 }}
            placeholder="Enter GitHub username (e.g., octocat)"
            value={ghUsername}
            onChange={(e) => setGhUsername(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary" disabled={ghLoading}>
            {ghLoading ? 'Fetching...' : 'Fetch Profile'}
          </button>
        </form>
        {ghProfile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16 }}>
            <img
              src={ghProfile.avatarUrl}
              alt={ghProfile.login}
              style={{ width: 52, height: 52, borderRadius: '50%' }}
            />
            <div>
              <div style={{ fontWeight: 600 }}>{ghProfile.name} (@{ghProfile.login})</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {ghProfile.bio || 'No bio'} &bull; {ghProfile.publicRepos} repos &bull; {ghProfile.followers} followers
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
