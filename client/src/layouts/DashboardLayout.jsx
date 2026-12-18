import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ACCENT_PRESETS, useTheme } from '../context/ThemeContext';
import BrandLogo from '../components/BrandLogo';
import {
  ActivityIcon,
  BellIcon,
  CloseIcon,
  DashboardIcon,
  LogoutIcon,
  MenuIcon,
  MoonIcon,
  ProfileIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  TrackerIcon,
  UsersIcon,
} from '../components/Icons';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/users', label: 'Users', icon: UsersIcon },
  { to: '/tracker', label: 'App Tracker', icon: TrackerIcon },
  { to: '/profile', label: 'My Profile', icon: ProfileIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
  { to: '/activity', label: 'Activity Logs', icon: ActivityIcon },
];

export default function DashboardLayout({
  onLogout,
  searchQuery = '',
  onSearchChange,
  user = { fullName: 'Workspace User', role: 'user' },
  activities = [],
  children,
}) {
  const { theme, toggleTheme, accent, setAccent } = useTheme();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifRead, setNotifRead] = useState(false);

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div className="sidebar-brand">
          <BrandLogo size={32} />
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.filter((item) => item.to !== '/users' || user?.role === 'admin').map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item danger"
            onClick={() => {
              onLogout?.();
              navigate('/login');
            }}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
            >
              <MenuIcon />
            </button>

            <div className="search-box">
              <SearchIcon />
              <input
                type="search"
                className="search-input"
                placeholder="Search users or activity..."
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                aria-label="Global search"
              />
            </div>
          </div>

          <div className="topbar-actions">
            <div className="palette-dots" role="group" aria-label="Theme color presets">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`palette-dot ${accent === p.id ? 'active' : ''}`}
                  style={{ background: p.swatch }}
                  title={p.label}
                  aria-label={`Switch theme to ${p.label}`}
                  onClick={() => setAccent(p.id)}
                />
              ))}
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                title="Recent notifications"
              >
                <BellIcon />
                {!notifRead && activities.length > 0 && <span className="notif-dot" />}
              </button>

              {notifOpen && (
                <div className="notif-dropdown page-enter" role="region" aria-label="Notifications">
                  <div className="notif-header">
                    <strong>Notifications</strong>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setNotifRead(true)}
                    >
                      Mark read
                    </button>
                  </div>
                  {activities.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      No recent notifications.
                    </p>
                  ) : (
                    <div className="notif-list">
                      {activities.slice(0, 5).map((item) => (
                        <div key={item.id} className="notif-item">
                          <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.action}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {item.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', marginTop: 10 }}
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/activity');
                    }}
                  >
                    View all activity
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="user-pill"
              onClick={() => navigate('/profile')}
              title="Open profile"
            >
              {user?.profilePicture || user?.avatarUrl ? (
                <img
                  src={user.profilePicture || user.avatarUrl}
                  alt={user?.fullName || 'User'}
                  className="avatar-img"
                />
              ) : (
                <span className="avatar-circle">{initials}</span>
              )}
              <span className="user-meta">
                <span className="user-name">{user?.fullName || 'User'}</span>
                <span className="user-role" style={{ textTransform: 'capitalize' }}>
                  {user?.role || 'user'}
                </span>
              </span>
            </button>
          </div>
        </header>

        <main className="page-content page-enter">{children}</main>
      </div>
    </div>
  );
}
