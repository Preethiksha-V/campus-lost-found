import api from './api';

export const itemService = {
  async searchItems(params = {}) {
    const res = await api.get('/items', { params });
    return res.data;
  },

  async getItemById(id) {
    const res = await api.get(`/items/${id}`);
    return res.data;
  },

  async createItem(formData) {
    const res = await api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  async updateItemStatus(id, status) {
    const res = await api.patch(`/items/${id}/status`, { status });
    return res.data;
  },

  async getUserReports() {
    const res = await api.get('/items/user/my-reports');
    return res.data;
  },

  async getItemMatches(id) {
    const res = await api.get(`/items/${id}/matches`);
    return res.data;
  }
};
