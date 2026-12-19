import { useCallback, useEffect, useMemo, useState } from 'react';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import { ActivityIcon, SettingsIcon, TrackerIcon } from '../components/Icons';
import { userService } from '../services/userService';
import { useToast } from '../context/ToastContext';

export default function AppTrackerPage() {
  const { showToast } = useToast();
  const [apps, setApps] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newApp, setNewApp] = useState({ name: '', platform: 'web' });
  const [appFilter, setAppFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAppForGuide, setSelectedAppForGuide] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [appsData, eventsData] = await Promise.all([
        userService.listTrackedApps(),
        userService.listTrackedEvents(),
      ]);
      setApps(appsData);
      setEvents(eventsData);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchApp = appFilter === 'all' || ev.appId === appFilter;
      const matchStatus = statusFilter === 'all' || ev.status === statusFilter;
      return matchApp && matchStatus;
    });
  }, [events, appFilter, statusFilter]);

  const handleCreateApp = async (e) => {
    e.preventDefault();
    if (!newApp.name.trim()) {
      showToast('App name is required.', 'error');
      return;
    }
    try {
      const created = await userService.createTrackedApp(newApp);
      setNewApp({ name: '', platform: 'web' });
      setModalOpen(false);
      setSelectedAppForGuide(created);
      await loadData();
      showToast('App registered! Copy your API key to send events.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggle = async (id) => {
    try {
      await userService.toggleTrackedApp(id);
      await loadData();
      showToast('App tracking status updated.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await userService.deleteTrackedApp(id);
      await loadData();
      showToast('App removed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSendTest = async (appId) => {
    try {
      await userService.sendTestTrackedEvent(appId);
      await loadData();
      showToast('Test event tracked!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const copyKey = async (apiKey) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      showToast('App API key copied to clipboard.', 'success');
    } catch {
      showToast('Unable to copy key.', 'error');
    }
  };

  const activeCount = apps.filter((a) => a.status === 'active').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">App Work Tracker</h1>
          <p className="page-subtitle">
            Connect external web, mobile, or automation apps and monitor their live work &amp; webhook events.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Register App
        </button>
      </div>

      <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatCard label="Connected Apps" value={apps.length} trend="Registered integrations" icon={TrackerIcon} />
        <StatCard label="Active Apps" value={activeCount} trend="Accepting events" icon={SettingsIcon} />
        <StatCard label="Tracked Events" value={events.length} trend="Latest 100 events" icon={ActivityIcon} />
      </section>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Connected Apps</h3>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading apps...</p>
        ) : apps.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No external apps registered yet. Click <strong>+ Register App</strong> to get a webhook key.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>App Name</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th>Events</th>
                  <th>App Key</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app._id}>
                    <td style={{ fontWeight: 600 }}>{app.name}</td>
                    <td>
                      <span className="badge badge-accent" style={{ textTransform: 'capitalize' }}>
                        {app.platform}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${app.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>{app.eventCount}</td>
                    <td>
                      <code style={{ fontSize: '0.78rem' }}>{app.apiKey.slice(0, 16)}...</code>{' '}
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => copyKey(app.apiKey)}>
                        Copy
                      </button>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSendTest(app._id)}>
                        Test Event
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedAppForGuide(app)}>
                        Webhook
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleToggle(app._id)}>
                        {app.status === 'active' ? 'Pause' : 'Resume'}
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(app._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <h3 className="card-title">Live External Work Feed</h3>
          <div className="filter-group">
            <select
              className="form-input"
              style={{ width: 170 }}
              value={appFilter}
              onChange={(e) => setAppFilter(e.target.value)}
            >
              <option value="all">All Apps</option>
              {apps.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              className="form-input"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No external app events tracked yet. Click <strong>Test Event</strong> on an app or POST to <code>/api/tracker/ingest</code>.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>App</th>
                  <th>Event Type</th>
                  <th>Work / Activity</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => (
                  <tr key={ev._id}>
                    <td style={{ fontWeight: 600 }}>{ev.appName}</td>
                    <td><span className="badge badge-accent">{ev.eventType}</span></td>
                    <td>{ev.title}</td>
                    <td>
                      <span
                        className={`badge ${
                          ev.status === 'success'
                            ? 'badge-success'
                            : ev.status === 'error'
                            ? 'badge-danger'
                            : 'badge-accent'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(ev.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Register External App" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreateApp}>
          <div className="form-field">
            <label className="form-label">App Name</label>
            <input
              className="form-input"
              placeholder="e.g., Portfolio Backend, CI Pipeline, Mobile App"
              value={newApp.name}
              onChange={(e) => setNewApp({ ...newApp, name: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Platform</label>
            <select
              className="form-input"
              value={newApp.platform}
              onChange={(e) => setNewApp({ ...newApp, platform: e.target.value })}
            >
              <option value="web">Web App</option>
              <option value="mobile">Mobile App</option>
              <option value="github">GitHub / CI</option>
              <option value="automation">Automation / Cron</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create App Key
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(selectedAppForGuide)}
        title={`Webhook Setup: ${selectedAppForGuide?.name || ''}`}
        onClose={() => setSelectedAppForGuide(null)}
      >
        {selectedAppForGuide && (
          <div style={{ fontSize: '0.86rem' }}>
            <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>
              Send a <code>POST</code> request from any app to track work in real time:
            </p>
            <pre
              style={{
                padding: 12,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
                overflowX: 'auto',
                fontSize: '0.78rem',
              }}
            >
{`curl -X POST ${window.location.origin}/api/tracker/ingest \\
  -H "Content-Type: application/json" \\
  -H "x-app-key: ${selectedAppForGuide.apiKey}" \\
  -d '{"eventType":"deploy","title":"Deployed v1.2 to production","status":"success"}'`}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
}
