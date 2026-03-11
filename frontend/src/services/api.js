import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Attach JWT token to all requests
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ns_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Global error handler
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ns_token');
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
  profile: () => api.get('/auth/profile'),
  update: data => api.put('/auth/profile', data),
};

// ─── Reports ─────────────────────────────────────────────────────────────────
export const reportsAPI = {
  list: params => api.get('/reports', { params }),
  get: id => api.get(`/reports/${id}`),
  create: data => api.post('/reports', data),
  status: (id, status) => api.put(`/reports/${id}/status`, { status }),
  upvote: id => api.post(`/reports/${id}/upvote`),
};

// ─── Emergency ───────────────────────────────────────────────────────────────
export const emergencyAPI = {
  active: () => api.get('/emergency/active'),
  all: () => api.get('/emergency/all'),
  sos: data => api.post('/emergency/sos', data),
  resolve: id => api.put(`/emergency/${id}/resolve`),
};

// ─── Analytics ────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  get: () => api.get('/analytics'),
};

// ─── Community ────────────────────────────────────────────────────────────────
export const communityAPI = {
  pods: () => api.get('/pods'),
  joinPod: id => api.post(`/pods/${id}/join`),
  leaderboard: () => api.get('/leaderboard'),
  activity: () => api.get('/activity'),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: () => api.get('/notifications'),
  markRead: () => api.put('/notifications/read'),
};

export default api;
