'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import axios from '@/lib/axios';

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface UseAdminDataOptions {
  apiEndpoint: string;
  defaultLimit?: number;
  additionalParams?: Record<string, string>;
}

interface UseAdminDataReturn<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  pagination: PaginationInfo;
  refetch: () => Promise<void>;
}

export function useAdminData<T>({ 
  apiEndpoint, 
  defaultLimit = 10,
  additionalParams = {}
}: UseAdminDataOptions): UseAdminDataReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: defaultLimit,
    totalPages: 0
  });

  const searchParams = useSearchParams();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters
      const params = new URLSearchParams();
      
      // Get current search params
      const currentPage = searchParams.get('page') || '1';
      const currentSearch = searchParams.get('search') || '';
      const currentLimit = searchParams.get('limit') || defaultLimit.toString();

      params.set('page', currentPage);
      params.set('limit', currentLimit);
      
      if (currentSearch.trim()) {
        params.set('search', currentSearch.trim());
      }

      // Add additional params
      Object.entries(additionalParams).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        }
      });

      const response = await axios.get(`${apiEndpoint}?${params.toString()}`);

      if (response.data.success) {
        // Handle different response formats from various APIs
        const responseData = response.data.data || 
                           response.data.users || 
                           response.data.helpers || 
                           response.data.services || 
                           response.data.orders || 
                           response.data.messages || 
                           response.data.categories || 
                           [];
        
        setData(responseData);
        setPagination(response.data.pagination || {
          total: 0,
          page: parseInt(currentPage),
          limit: parseInt(currentLimit),
          totalPages: 0
        });
      } else {
        throw new Error(response.data.error || 'Failed to fetch data');
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.error || err.message || 'Failed to fetch data');
      setData([]);
      setPagination({
        total: 0,
        page: 1,
        limit: defaultLimit,
        totalPages: 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchParams, apiEndpoint]);

  return {
    data,
    loading,
    error,
    pagination,
    refetch: fetchData
  };
} 