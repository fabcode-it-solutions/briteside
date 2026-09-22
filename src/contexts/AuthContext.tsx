'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { backendAuth } from '@/lib/auth/backend-auth';
import { User } from '@/types/auth';
import { useCsrfActions } from '@/stores/csrfStore';
import { useUserStore } from '@/stores/userStore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (usernameOrEmailOrPhone: string, password: string) => Promise<void>;
  register: (userData: {
    phoneNumber: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
    dob: Date;
    userInformation?: {
      address?: string;
      city?: string;
      state?: string;
      country?: string;
      postalCode?: string;
      latitude?: number;
      longitude?: number;
      googlePlaceId?: string;
    };
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { fetchCsrfToken, clearCsrfToken } = useCsrfActions();
  const { setUser: setStoreUser, clearUserData } = useUserStore();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const session = await backendAuth.getSession();
      if (session?.data.user) {
        setUser(session.data.user);
        setStoreUser(session.data.user);
      } else {
        clearUserData();
      }
    } catch (error) {
      console.error('Auth check error:', error);
      clearUserData();
    } finally {
      setLoading(false);
    }
  };

  const login = async (usernameOrEmailOrPhone: string, password: string) => {
    setLoading(true);
    try {
      const csrfToken = await fetchCsrfToken();
      const response = await backendAuth.login(usernameOrEmailOrPhone, password, csrfToken);
      setUser(response.data.user);
      setStoreUser(response.data.user);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: {
    phoneNumber: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
    dob: Date;
    userInformation?: {
      address?: string;
      city?: string;
      state?: string;
      country?: string;
      postalCode?: string;
      latitude?: number;
      longitude?: number;
      googlePlaceId?: string;
    };
  }) => {
    setLoading(true);
    try {
      const csrfToken = await fetchCsrfToken();
      const response = await backendAuth.register(userData, csrfToken);
      setUser(response.data.user);
      setStoreUser(response.data.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const csrfToken = await fetchCsrfToken();
      await backendAuth.logout(csrfToken);
      setUser(null);
      clearUserData();
    } finally {
      setLoading(false);
      clearCsrfToken();
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      setStoreUser(updatedUser);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
