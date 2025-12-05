import axios from 'axios';
import { API_URL, API_ENDPOINTS } from '@/utils/constants';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: (data) => api.post(API_ENDPOINTS.AUTH.SIGNUP, data),
  login: (data) => api.post(API_ENDPOINTS.AUTH.LOGIN, data),
  getMe: () => api.get(API_ENDPOINTS.AUTH.ME),
  logout: () => api.post(API_ENDPOINTS.AUTH.LOGOUT),
};

// Channel APIs
export const channelAPI = {
  getAll: () => api.get(API_ENDPOINTS.CHANNELS.GET_ALL),
  getOne: (id) => api.get(API_ENDPOINTS.CHANNELS.GET_ONE(id)),
  create: (data) => api.post(API_ENDPOINTS.CHANNELS.CREATE, data),
  join: (id) => api.post(API_ENDPOINTS.CHANNELS.JOIN(id)),
  leave: (id) => api.post(API_ENDPOINTS.CHANNELS.LEAVE(id)),
  getMembers: (id) => api.get(API_ENDPOINTS.CHANNELS.MEMBERS(id)),
};

// Message APIs
export const messageAPI = {
  get: (channelId, params) => api.get(API_ENDPOINTS.MESSAGES.GET(channelId), { params }),
  send: (channelId, data) => api.post(API_ENDPOINTS.MESSAGES.SEND(channelId), data),
  edit: (messageId, data) => api.put(API_ENDPOINTS.MESSAGES.EDIT(messageId), data),
  delete: (messageId) => api.delete(API_ENDPOINTS.MESSAGES.DELETE(messageId)),
};

export default api;