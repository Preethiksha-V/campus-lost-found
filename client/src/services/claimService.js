import api from './api';

export const claimService = {
  async submitContactClaim(itemId, verificationMessage) {
    const res = await api.post('/claims', {
      item_id: itemId,
      verification_message: verificationMessage
    });
    return res.data;
  },

  async getMyClaims() {
    const res = await api.get('/claims/my-claims');
    return res.data;
  },

  async getReceivedClaims() {
    const res = await api.get('/claims/received');
    return res.data;
  },

  async respondToClaim(claimId, action, responseNotes = '') {
    const res = await api.patch(`/claims/${claimId}/respond`, {
      action,
      response_notes: responseNotes
    });
    return res.data;
  },

  async markRecovered(itemId, handoverNotes = '') {
    const res = await api.post(`/claims/${itemId}/recover`, {
      handover_notes: handoverNotes
    });
    return res.data;
  }
};
