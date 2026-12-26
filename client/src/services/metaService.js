import api from './api';

export const metaService = {
  async getCategories() {
    const res = await api.get('/meta/categories');
    return res.data;
  },

  async getLocations() {
    const res = await api.get('/meta/locations');
    return res.data;
  },

  async getPublicStats() {
    const res = await api.get('/meta/stats');
    return res.data;
  }
};
