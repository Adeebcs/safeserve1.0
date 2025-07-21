'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axiosInstance from '@/lib/axios';
import cache from '@/lib/utils/cache';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'helper' | 'admin';
  isBlocked: boolean;
  subscription?: string;
  subscription_start?: string;
  subscription_end?: string;
  avatar?: string;
}

interface SubscriptionStatus {
  name: string;
  validUntil: string;
  wallet_cashback: number;
}

interface UserContextType {
  user: User | null;
  subscriptionStatus: SubscriptionStatus | null;
  loading: boolean;
  error: string | null;
  refetchUser: () => Promise<void>;
  clearUser: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check cache first
      const cacheKey = 'user-data';
      const cachedUser = cache.get<User>(cacheKey);
      
      if (cachedUser) {
        setUser(cachedUser);
        
        // Fetch subscription status if user has subscription
        if (cachedUser.subscription) {
          await fetchSubscriptionStatus();
        }
        
        setLoading(false);
        return;
      }

      const response = await axiosInstance.get('/auth/me');
      
      if (response.data.success && response.data.user) {
        const userData = response.data.user;
        setUser(userData);
        
        // Cache user data for 5 minutes
        cache.set(cacheKey, userData, 5 * 60 * 1000);
        
        // Fetch subscription status if user has subscription
        if (userData.subscription) {
          await fetchSubscriptionStatus();
        }
      } else {
        throw new Error('Invalid user data');
      }
    } catch (error: any) {
      console.error('Error fetching user:', error);
      setError(error.message || 'Failed to fetch user data');
      
      if (error.response?.status === 403) {
        setError('Account blocked');
      } else if (error.response?.status === 401) {
        setError('Unauthorized');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptionStatus = async () => {
    try {
      const subRes = await axiosInstance.get('/api/user/subscriptions/status');
      if (subRes.data.success && subRes.data.subscription) {
        setSubscriptionStatus({
          name: subRes.data.subscription.name,
          validUntil: subRes.data.subscription.valid_until,
          wallet_cashback: subRes.data.subscription.wallet_cashback
        });
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    }
  };

  const refetchUser = async () => {
    // Clear cache and refetch
    cache.delete('user-data');
    await fetchUser();
  };

  const clearUser = () => {
    setUser(null);
    setSubscriptionStatus(null);
    setError(null);
    cache.delete('user-data');
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const value: UserContextType = {
    user,
    subscriptionStatus,
    loading,
    error,
    refetchUser,
    clearUser
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
} 