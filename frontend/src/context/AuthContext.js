import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      localStorage.removeItem('sms_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('sms_token');
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  const login = async (identifier, password, expectedRole = null) => {
    const endpoint = expectedRole ? `/auth/${expectedRole}/login` : '/auth/login';
    const payload = { identifier, email: identifier, password };
    if (expectedRole) payload.expectedRole = expectedRole;
    const { data } = await api.post(endpoint, payload);
    localStorage.setItem('sms_token', data.token);
    setUser(data.user);
    await fetchMe();
    if (data.user?.mustChangePassword) {
      toast('Please update your temporary password in Profile.', { icon: '🔐' });
    } else {
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
    }
    return data.user;
  };

  const applySession = useCallback(async (token, userData) => {
    localStorage.setItem('sms_token', token);
    setUser(userData);
    await fetchMe();
  }, [fetchMe]);

  const logout = useCallback(() => {
    localStorage.removeItem('sms_token');
    setUser(null);
    setProfile(null);
    toast.success('Logged out successfully');
  }, []);

  const updateUser = useCallback((u) => setUser((p) => ({ ...p, ...u })), []);

  return (
    <AuthContext.Provider value={{
      user, profile, loading, login, logout, updateUser, applySession, refreshUser: fetchMe,
      isAdmin:   user?.role === 'admin',
      isTeacher: user?.role === 'teacher',
      isStaff:   user?.role === 'staff',
      isStudent: user?.role === 'student',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
