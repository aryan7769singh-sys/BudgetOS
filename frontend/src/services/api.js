import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('budgetos_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('budgetos_token');
      localStorage.removeItem('budgetos_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  joinTeam: (data) => api.post('/auth/join-team', data),
  getMe: () => api.get('/auth/me')
};

// Team API
export const teamAPI = {
  getMyTeam: () => api.get('/teams/my-team'),
  updateTeam: (id, data) => api.put(`/teams/${id}`, data),
  removeMember: (userId) => api.delete(`/teams/members/${userId}`)
};

// Expenses API
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
  getAnalytics: () => api.get('/expenses/analytics'),
  exportCSV: () => api.get('/expenses/export', { responseType: 'blob' })
};

export default api;
