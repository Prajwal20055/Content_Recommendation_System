// ============================================
// Auth Context – QuizIQ
// ============================================
import { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(authService.getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const isAuthenticated = !!user;

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.login(email, password);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user?.name || 'User'}! 🎉`);
      return data;
    } catch (err) {
      const msg = err?.message || 'Login failed. Please try again.';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.register(payload);
      setUser(data.user);
      toast.success('Account created successfully! Welcome to QuizIQ 🚀');
      return data;
    } catch (err) {
      const msg = err?.message || 'Registration failed. Please try again.';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    toast.success('Logged out successfully.');
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    setLoading(true);
    try {
      const data = await authService.updateProfile(profileData);
      setUser(data.user);
      toast.success('Profile updated!');
      return data;
    } catch (err) {
      const msg = err?.message || 'Failed to update profile.';
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      isAuthenticated,
      login,
      register,
      logout,
      updateProfile,
      clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
