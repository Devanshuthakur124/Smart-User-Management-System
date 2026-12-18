import { useEffect, useState } from 'react';
import { ACCENT_PRESETS, useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage({ user, activities = [], onUpdatePreferences }) {
  const { theme, mode, setMode, accent, setAccent } = useTheme();
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState({
    securityAlerts: user?.preferences?.securityAlerts ?? true,
    weeklyDigest: user?.preferences?.weeklyDigest ?? false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.preferences) {
      setPrefs({
        securityAlerts: Boolean(user.preferences.securityAlerts),
        weeklyDigest: Boolean(user.preferences.weeklyDigest),
      });
    }
  }, [user]);

  const handleSavePrefs = async () => {
    setSaving(true);
    try {
      await onUpdatePreferences?.({ preferences: prefs });
      showToast('Preferences saved to your account.', 'success');
    } catch (err) {
      showToast(err?.message || 'Unable to save preferences.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadData = () => {
    const exportObj = {
      exportedAt: new Date().toISOString(),
      account: user,
      recentActivities: activities,
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sums-my-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Account data downloaded as JSON.', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Customize theme mode, accent palette, notifications, and data exports.
          </p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Appearance Mode</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
            Active theme: <strong style={{ textTransform: 'capitalize' }}>{theme}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['system', 'light', 'dark'].map((opt) => (
              <button
                key={opt}
                type="button"
                className={`btn btn-sm ${mode === opt ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => {
                  setMode(opt);
                  showToast(`Theme mode set to ${opt}.`, 'info');
                }}
              >
                {opt === 'system' ? 'System Auto' : opt}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 22, paddingTop: 18, borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Accent Color Palette</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
            Choose a professional brand accent for buttons, active links, and charts.
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`btn btn-sm ${accent === preset.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setAccent(preset.id);
                  showToast(`Accent updated to ${preset.label}.`, 'success');
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: preset.swatch,
                    border: '1px solid rgba(255,255,255,0.6)',
                  }}
                />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ paddingTop: 18, borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Notification &amp; Security Preferences</div>

          <label className="switch-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Security Alerts</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Notify me on new sign-ins, OAuth logins, and password changes.
              </div>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={prefs.securityAlerts}
              onChange={(e) => setPrefs((p) => ({ ...p, securityAlerts: e.target.checked }))}
            />
          </label>

          <label className="switch-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Weekly Activity Digest</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Receive a weekly summary of account activity.
              </div>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={prefs.weeklyDigest}
              onChange={(e) => setPrefs((p) => ({ ...p, weeklyDigest: e.target.checked }))}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadData}>
              Download My Data (JSON)
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSavePrefs} disabled={saving}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
