import api from './api';

export const securityService = {
  async getDashboard() {
    const res = await api.get('/security/dashboard');
    return res.data;
  },

  async updateCustody(itemId, custodyData) {
    const res = await api.patch(`/security/items/${itemId}/custody`, custodyData);
    return res.data;
  },

  async verifyHandover(itemId, handoverData) {
    const res = await api.post(`/security/items/${itemId}/handover`, handoverData);
    return res.data;
  }
};
