import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import ActivityLogsPage from './pages/ActivityLogsPage';
import AppTrackerPage from './pages/AppTrackerPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import OAuthCallbackPage from './pages/OAuthCallbackPage';
import { userService } from './services/userService';

function ProtectedShell({ searchQuery, onSearchChange, activities }) {
  const { user, loading, isAuthenticated, logout } = useAuth();

  if (loading) {
    const handleUnlinkProvider = async (provider) => {
    const updated = await userService.unlinkProvider(provider);
    setUser(updated);
    await refreshWorkspace();
  };

  return (
      <div className="auth-shell">
        <p style={{ color: 'var(--text-muted)' }}>Loading workspace...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleUnlinkProvider = async (provider) => {
    const updated = await userService.unlinkProvider(provider);
    setUser(updated);
    await refreshWorkspace();
  };

  return (
    <DashboardLayout
      user={user}
      activities={activities}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onLogout={logout}
    >
      <Outlet />
    </DashboardLayout>
  );
}

function AdminOnlyRoute({ children }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { showToast } = useToast();
  const { user, setUser, isAuthenticated, isAdmin, login, register, refreshUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    newRegistrations: 0,
    analytics: [],
    recentUsers: [],
  });

  const refreshWorkspace = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const activityList = await userService.getActivities();
      setActivities(activityList);

      if (isAdmin) {
        const [usersList, statsData] = await Promise.all([
          userService.listUsers(),
          userService.getAdminStats(),
        ]);
        setUsers(usersList);
        setStats(statsData);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [isAuthenticated, isAdmin, showToast]);

  useEffect(() => {
    refreshWorkspace();
  }, [refreshWorkspace]);

  const handleAddUser = async (values) => {
    await userService.createUser({ ...values, password: values.password || 'TempPass123!' });
    await refreshWorkspace();
  };

  const handleEditUser = async (id, values) => {
    await userService.updateUser(id, values);
    await refreshWorkspace();
  };

  const handleToggleStatus = async (id) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'inactive' : 'active';
    try {
      await userService.updateUserStatus(id, nextStatus);
      await refreshWorkspace();
      showToast(`User marked ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await userService.deleteUser(id);
      await refreshWorkspace();
      showToast('User deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateProfile = async (values) => {
    const updated = await userService.updateProfile(values);
    setUser(updated);
    await refreshWorkspace();
  };

  const handleChangePassword = async (values) => {
    await userService.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
    await refreshWorkspace();
  };

  const handleUnlinkProvider = async (provider) => {
    const updated = await userService.unlinkProvider(provider);
    setUser(updated);
    await refreshWorkspace();
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={login} />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage onRegister={register} />}
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/oauth-callback" element={<OAuthCallbackPage />} />

      <Route
        element={
          <ProtectedShell
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activities={activities}
          />
        }
      >
        <Route
          path="/dashboard"
          element={
            <DashboardPage
              user={user}
              stats={stats}
              analytics={stats.analytics}
              recentUsers={stats.recentUsers}
              activities={activities}
              searchQuery={searchQuery}
            />
          }
        />
        <Route
          path="/users"
          element={
            <AdminOnlyRoute>
              <UsersPage
                users={users}
                onAddUser={handleAddUser}
                onEditUser={handleEditUser}
                onToggleStatus={handleToggleStatus}
                onDeleteUser={handleDeleteUser}
              />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProfilePage
              user={user}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onUnlinkProvider={handleUnlinkProvider}
              onRefreshUser={refreshUser}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsPage
              user={user}
              activities={activities}
              onUpdatePreferences={handleUpdateProfile}
            />
          }
        />
        <Route path="/activity" element={<ActivityLogsPage activities={activities} />} />
        <Route path="/tracker" element={<AppTrackerPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  const handleUnlinkProvider = async (provider) => {
    const updated = await userService.unlinkProvider(provider);
    setUser(updated);
    await refreshWorkspace();
  };

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
