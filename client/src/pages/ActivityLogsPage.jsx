import { useMemo, useState } from 'react';
import { useToast } from '../context/ToastContext';

function downloadCsv(rows, filename) {
  const header = ['User', 'Type', 'Action', 'Description', 'Status', 'Timestamp'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [r.userName, r.type, r.action, r.description, r.status, new Date(r.timestamp).toISOString()]
        .map(escape)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ActivityLogsPage({ activities = [] }) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      const matchesType = filter === 'all' || a.type === filter;
      const matchesQ =
        !q ||
        a.userName.toLowerCase().includes(q) ||
        a.action.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q);
      return matchesType && matchesQ;
    });
  }, [activities, filter, search]);

  const handleExport = () => {
    if (visible.length === 0) {
      showToast('No activity logs to export.', 'info');
      return;
    }
    downloadCsv(visible, `sums-activity-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast(`Exported ${visible.length} log entries.`, 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Activity Logs</h1>
          <p className="page-subtitle">Audit trail of authentication, profile, and admin events.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
          Export CSV
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-group">
            <input
              type="search"
              className="form-input"
              style={{ width: 240 }}
              placeholder="Search user or action..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-input"
              style={{ width: 190 }}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Event Types</option>
              <option value="auth">Authentication</option>
              <option value="profile">Profile</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Showing {visible.length} events
          </span>
        </div>

        {visible.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No activity logs recorded yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 600 }}>{log.userName}</td>
                    <td><span className="badge badge-accent">{log.type}</span></td>
                    <td>{log.action}</td>
                    <td>{log.description}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
