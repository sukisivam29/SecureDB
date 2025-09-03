import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../config/api';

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

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        // Token is now handled by the API interceptor
      } catch (error) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/api/auth/login', {
        email,
        password
      });

      if (response.data.token) {
        const { token, userId, email: userEmail, displayName } = response.data;
        
        const userData = {
          userId,
          email: userEmail,
          displayName
        };

        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(userData));
        // Token is now handled by the API interceptor
        
        setUser(userData);
        toast.success('Login successful!');
        return true;
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      return false;
    }
  };

  const register = async (email, password, displayName) => {
    try {
      const response = await api.post('/api/auth/register', {
        email,
        password,
        displayName
      });

      if (response.data.token) {
        const { token, userId, email: userEmail, displayName: userName } = response.data;
        
        const userData = {
          userId,
          email: userEmail,
          displayName: userName
        };

        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(userData));
        // Token is now handled by the API interceptor
        
        setUser(userData);
        toast.success('Registration successful!');
        return true;
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    // Token removal is handled by the API interceptor
    setUser(null);
    toast.success('Logged out successfully');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
