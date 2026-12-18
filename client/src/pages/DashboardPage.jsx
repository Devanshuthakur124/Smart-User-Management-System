import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import AnalyticsChart from '../components/AnalyticsChart';
import { ActivityIcon, ProfileIcon, SettingsIcon, UsersIcon } from '../components/Icons';

function getInitials(name = 'U') {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function DashboardPage({
  user,
  stats = { totalUsers: 0, activeUsers: 0, inactiveUsers: 0, newRegistrations: 0 },
  analytics = [],
  recentUsers = [],
  activities = [],
  searchQuery = '',
}) {
  const isAdmin = user?.role === 'admin';

  const profileFields = [
    user?.fullName,
    user?.email,
    user?.phone,
    user?.location,
    user?.bio,
    user?.profilePicture,
  ];
  const completionPct = Math.round(
    (profileFields.filter((v) => String(v || '').trim().length > 0).length / profileFields.length) * 100
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredActivities = q
    ? activities.filter(
        (a) =>
          a.userName.toLowerCase().includes(q) ||
          a.action.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      )
    : activities;

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-eyebrow">
            <span className="badge badge-accent" style={{ textTransform: 'capitalize' }}>
              {user?.role || 'user'} Workspace
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Welcome back, {user?.fullName || 'User'}
          </h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Monitor user growth, account health, and real-time system activity.'
              : 'Track your profile completion, security status, and recent activity.'}
          </p>
        </div>

        <div className="hero-actions">
          {isAdmin && (
            <Link to="/users" className="btn btn-primary btn-sm">
              Manage Users
            </Link>
          )}
          <Link to="/profile" className="btn btn-secondary btn-sm">
            My Profile ({completionPct}%)
          </Link>
        </div>
      </section>

      {isAdmin ? (
        <section className="stats-grid" aria-label="Admin Metrics">
          <StatCard label="Total Users" value={stats.totalUsers} trend="Registered accounts" icon={UsersIcon} />
          <StatCard label="Active Users" value={stats.activeUsers} trend="Currently active" icon={ActivityIcon} />
          <StatCard
            label="Inactive Users"
            value={stats.inactiveUsers}
            trend="Deactivated / pending"
            trendType="warn"
            icon={SettingsIcon}
          />
          <StatCard label="New Registrations" value={stats.newRegistrations} trend="Last 7 days" icon={ProfileIcon} />
        </section>
      ) : (
        <section className="stats-grid" aria-label="User Overview">
          <StatCard label="Account Status" value={user?.status || 'active'} trend="Verified" icon={ProfileIcon} />
          <StatCard label="Profile Completion" value={`${completionPct}%`} trend="Personal details" icon={SettingsIcon} />
          <StatCard
            label="Member Since"
            value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Today'}
            trend="Account created"
            icon={UsersIcon}
          />
          <StatCard label="Recent Events" value={activities.length} trend="Logged actions" icon={ActivityIcon} />
        </section>
      )}

      {isAdmin && (
        <section className="dashboard-split">
          <AnalyticsChart data={analytics} />

          <div className="card card-hover">
            <div className="card-header">
              <h3 className="card-title">Recent Registrations</h3>
              <Link to="/users" style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
                View all
              </Link>
            </div>

            {recentUsers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No recent registrations yet.
              </p>
            ) : (
              <div className="recent-list">
                {recentUsers.map((u) => (
                  <div className="recent-item" key={u.id}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="avatar-circle">{getInitials(u.fullName)}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.fullName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                    </div>
                    <span className="badge badge-accent" style={{ textTransform: 'capitalize' }}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
          <Link to="/activity" style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
            Full audit log
          </Link>
        </div>

        {filteredActivities.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No matching activity records found.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <span className="avatar-circle avatar-sm">{getInitials(item.userName)}</span>
                        <span style={{ fontWeight: 600 }}>{item.userName}</span>
                      </div>
                    </td>
                    <td>{item.action}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{item.description}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.status === 'active' ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        &bull; {item.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
