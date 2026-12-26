import api from './api';

export const authService = {
  async requestRegistrationOtp(userData) {
    const res = await api.post('/auth/register-request', userData);
    return res.data;
  },

  async verifyOtpAndRegister(verificationData) {
    const res = await api.post('/auth/register-verify', verificationData);
    return res.data;
  },

  async login(credentials) {
    const res = await api.post('/auth/login', credentials);
    return res.data;
  },

  async requestForgotPasswordOtp(email) {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async verifyOtpAndResetPassword(resetData) {
    const res = await api.post('/auth/reset-password', resetData);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  }
};
