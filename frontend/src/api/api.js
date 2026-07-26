import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor attaching Bearer JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token expiration / auth errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token on 401 if unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// API Endpoints
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  forgotPassword: (data) => API.post('/auth/forgot-password', data),
  resetPassword: (data) => API.post('/auth/reset-password', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data)
};

export const farmsAPI = {
  getAll: () => API.get('/farms'),
  getById: (id) => API.get(`/farms/${id}`),
  create: (data) => API.post('/farms', data),
  update: (id, data) => API.put(`/farms/${id}`, data),
  delete: (id) => API.delete(`/farms/${id}`)
};

export const cropsAPI = {
  getSupported: () => API.get('/crops/supported'),
  getAll: () => API.get('/crops'),
  getById: (id) => API.get(`/crops/${id}`),
  create: (data) => API.post('/crops', data),
  update: (id, data) => API.put(`/crops/${id}`, data),
  delete: (id) => API.delete(`/crops/${id}`)
};

export const irrigationAPI = {
  getRecommendation: (cropId) => API.get(`/irrigation/recommend/${cropId}`),
  generateSchedule: (farmId) => API.post('/irrigation/generate-schedule', { farm_id: farmId })
};

export const schedulesAPI = {
  getAll: () => API.get('/schedules'),
  getToday: (farmId) => API.get(farmId ? `/schedules/today?farm_id=${farmId}` : '/schedules/today'),
  updateStatus: (id, status) => API.put(`/schedules/${id}/status`, { status }),
  delete: (id) => API.delete(`/schedules/${id}`)
};

export const waterUsageAPI = {
  logUsage: (data) => API.post('/water-usage/log', data),
  getSummary: (farmId) => API.get(farmId ? `/water-usage/summary?farm_id=${farmId}` : '/water-usage/summary')
};

export const notificationsAPI = {
  getAll: () => API.get('/notifications'),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
  delete: (id) => API.delete(`/notifications/${id}`)
};

export const dashboardAPI = {
  getSummary: (farmId) => API.get(farmId ? `/dashboard?farm_id=${farmId}` : '/dashboard')
};

export default API;
