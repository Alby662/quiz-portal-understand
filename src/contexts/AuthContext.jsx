import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';
import websocketService from '../services/websocket';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  // Check for existing session on app load
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Setup WebSocket connection when user is authenticated
  useEffect(() => {
    if (user && isAuthenticated) {
      websocketService.connect(user);
    } else {
      websocketService.disconnect();
    }

    return () => {
      websocketService.disconnect();
    };
  }, [user, isAuthenticated]);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        apiService.setToken(token);
        const response = await apiService.getProfile();
        setUser(response.data);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      // Clear invalid token
      localStorage.removeItem('token');
      apiService.setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      setError(null);
      const response = await apiService.login({ email, password });
      
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true, user: response.user };
      }
      
      setLoading(false);
      return { success: false, error: response.message };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.message || error.message || 'Login failed';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const demoLogin = async (email) => {
    setLoading(true);
    try {
      setError(null);
      const response = await apiService.demoLogin(email);
      
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true, user: response.user };
      }
      
      setLoading(false);
      return { success: false, error: response.message };
    } catch (error) {
      console.error('Demo login error:', error);
      const message = error.response?.message || error.message || 'Demo login failed';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const signup = async (userData) => {
    setLoading(true);
    try {
      setError(null);
      const response = await apiService.register(userData);
      
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true, user: response.user };
      }
      
      setLoading(false);
      return { success: false, error: response.message };
    } catch (error) {
      console.error('Registration error:', error);
      const message = error.response?.message || error.message || 'Registration failed';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if API call fails
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      setError(null);
      const response = await apiService.updateProfile(profileData);
      
      if (response.success) {
        setUser(response.data);
        setLoading(false);
        return { success: true, user: response.data };
      }
      
      setLoading(false);
      return { success: false, error: response.message };
    } catch (error) {
      console.error('Profile update error:', error);
      const message = error.response?.message || error.message || 'Profile update failed';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const updatePassword = async (passwordData) => {
    setLoading(true);
    try {
      setError(null);
      const response = await apiService.updatePassword(passwordData);
      
      if (response.success) {
        // Password update might return new token
        if (response.token) {
          apiService.setToken(response.token);
        }
        setLoading(false);
        return { success: true };
      }
      
      setLoading(false);
      return { success: false, error: response.message };
    } catch (error) {
      console.error('Password update error:', error);
      const message = error.response?.message || error.message || 'Password update failed';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const getRedirectPath = (userRole) => {
    switch (userRole) {
      case 'teacher':
      case 'admin': // Keep backward compatibility
        return '/teacher/Dashboard';
      case 'candidate':
        return '/candidate/Dashboard';
      default:
        return '/';
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    demoLogin,
    signup,
    logout,
    updateProfile,
    updatePassword,
    getRedirectPath,
    checkAuthStatus,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
