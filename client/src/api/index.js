import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '../router';

const api = axios.create({ baseURL: '/api', timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      router.push('/login');
      ElMessage.error('请重新登录');
    } else {
      ElMessage.error(err.response?.data?.error || '请求失败');
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/password', data),
};

// Users (admin)
export const userApi = {
  list: () => api.get('/users'),
  toggleStatus: (id, status) => api.patch(`/users/${id}/status`, { status }),
};

// URLs
export const urlApi = {
  list: (params) => api.get('/urls', { params }),
  mine: (params) => api.get('/urls/mine', { params }),
  get: (id) => api.get(`/urls/${id}`),
  create: (data) => api.post('/urls', data),
  update: (id, data) => api.put(`/urls/${id}`, data),
  delete: (id) => api.delete(`/urls/${id}`),
  pending: (params) => api.get('/urls/review/pending', { params }),
  review: (id, data) => api.post(`/urls/review/${id}`, data),
};

// Categories
export const categoryApi = {
  list: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Audit
export const auditApi = {
  logs: (params) => api.get('/audit/logs', { params }),
};

export default api;
