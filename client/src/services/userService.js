import api from './api';

export const userService = {
  async listUsers(params = {}) {
    const { data } = await api.get('/users', { params });
    return data.data;
  },
  async createUser(payload) {
    const { data } = await api.post('/users', payload);
    return data.data;
  },
  async updateUser(id, payload) {
    const { data } = await api.put(`/users/${id}`, payload);
    return data.data;
  },
  async deleteUser(id) {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
  async updateUserStatus(id, status) {
    const { data } = await api.put(`/admin/users/${id}/status`, { status });
    return data.data;
  },
  async getAdminStats() {
    const { data } = await api.get('/admin/stats');
    return data.data;
  },
  async getActivities(type = 'all') {
    const { data } = await api.get('/admin/activities', { params: { type } });
    return data.data;
  },
  async getProfile() {
    const { data } = await api.get('/profile');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/profile', payload);
    return data.data;
  },
  async changePassword(payload) {
    const { data } = await api.put('/profile/password', payload);
    return data;
  },
  async fetchGitHubProfile(username) {
    const { data } = await api.get(`/integrations/github/${encodeURIComponent(username)}`);
    return data.data;
  },
  async getOAuthProviders() {
    const { data } = await api.get('/auth/providers');
    return data.data;
  },
  async unlinkProvider(provider) {
    const { data } = await api.delete(`/profile/linked-accounts/${encodeURIComponent(provider)}`);
    return data.data;
  },
  async listTrackedApps() {
    const { data } = await api.get('/tracker/apps');
    return data.data;
  },
  async createTrackedApp(payload) {
    const { data } = await api.post('/tracker/apps', payload);
    return data.data;
  },
  async toggleTrackedApp(id) {
    const { data } = await api.put(`/tracker/apps/${id}/toggle`);
    return data.data;
  },
  async deleteTrackedApp(id) {
    const { data } = await api.delete(`/tracker/apps/${id}`);
    return data;
  },
  async listTrackedEvents(params = {}) {
    const { data } = await api.get('/tracker/events', { params });
    return data.data;
  },
  async sendTestTrackedEvent(appId) {
    const { data } = await api.post(`/tracker/events/test/${appId}`);
    return data.data;
  },
};
