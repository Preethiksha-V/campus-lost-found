import api from './api';

export const adminService = {
  async getMetrics() {
    const res = await api.get('/admin/metrics');
    return res.data;
  },

  async getUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  async toggleUserStatus(userId, isActive) {
    const res = await api.patch(`/admin/users/${userId}/status`, { is_active: isActive });
    return res.data;
  },

  async getAuditLogs(params = {}) {
    const res = await api.get('/admin/audit-logs', { params });
    return res.data;
  },

  async moderateItem(itemId, action, reason = '') {
    const res = await api.post(`/admin/items/${itemId}/moderate`, { action, reason });
    return res.data;
  }
};
