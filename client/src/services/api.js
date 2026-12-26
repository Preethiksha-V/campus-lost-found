import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vit_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Token Expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If token expired, clear localStorage and emit event
      if (localStorage.getItem('vit_auth_token')) {
        localStorage.removeItem('vit_auth_token');
        localStorage.removeItem('vit_auth_user');
        window.dispatchEvent(new Event('vit_auth_logout'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
