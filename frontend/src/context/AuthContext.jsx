import React, { createContext, useState, useCallback } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(() => {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
  });

  const setUser = useCallback((userData) => {
    setUserState(userData);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUserState(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed. Please check credentials.';
    }
  };

  const register = async (name, email, password) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setUserState(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed.';
    }
  };

  const logout = () => {
    setUserState(null);
    localStorage.removeItem('userInfo');
  };

  const forgotPassword = async (email) => {
    try {
      const { data } = await api.post('/auth/forgotpassword', { email });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Error sending reset email.';
    }
  };

  const resetPassword = async (email, code, password) => {
    try {
      const { data } = await api.put('/auth/resetpassword', { email, code, password });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Error resetting password.';
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, forgotPassword, resetPassword, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
