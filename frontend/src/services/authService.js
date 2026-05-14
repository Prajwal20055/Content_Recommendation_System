// ============================================
// Auth Service – QuizIQ
// ============================================
import api from './api';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';

const authService = {
  /**
   * Login with email and password
   */
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.TOKEN, data.token);
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(data.user));
    }
    return data;
  },

  /**
   * Register a new user
   */
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.TOKEN, data.token);
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(data.user));
    }
    return data;
  },

  /**
   * Logout – clear storage
   */
  logout: () => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
  },

  /**
   * Get current user from localStorage
   */
  getCurrentUser: () => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  /**
   * Get current token
   */
  getToken: () => localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN),

  /**
   * Check if user is authenticated
   */
  isAuthenticated: () => !!localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN),

  /**
   * Update user profile
   */
  updateProfile: async (profileData) => {
    const { data } = await api.put('/auth/profile', profileData);
    if (data.user) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(data.user));
    }
    return data;
  },

  /**
   * Change password
   */
  changePassword: async (currentPassword, newPassword) => {
    const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
    return data;
  },

  /**
   * Refresh profile from server
   */
  fetchProfile: async () => {
    const { data } = await api.get('/auth/me');
    if (data.user) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER, JSON.stringify(data.user));
    }
    return data.user;
  },
};

export default authService;
