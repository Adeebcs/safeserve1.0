'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from '@/lib/axios';
import { SalesItem, SalesSummary, PaginationInfo, SalesFilters } from './types';
import SalesTable from './SalesTable';
import FilterControls from './FilterControls';
import ExportControls from './ExportControls';
import LoadingSpinner from '../orders/LoadingSpinner';
import ErrorDisplay from '../orders/ErrorDisplay';

export default function SalesManagement() {
  const [sales, setSales] = useState<SalesItem[]>([]);
  const [summary, setSummary] = useState<SalesSummary>({
    totalSales: 0,
    totalDiscounts: 0,
    totalHelperEarnings: 0,
    totalOrders: 0,
    averageOrderValue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [filters, setFilters] = useState<SalesFilters>({});
  
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const currentPage = parseInt(searchParams.get('page') || '1');
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const status = searchParams.get('status') || undefined;
    const paymentStatus = searchParams.get('paymentStatus') || undefined;

    const currentFilters: SalesFilters = {
      startDate,
      endDate,
      status,
      paymentStatus
    };

    setFilters(currentFilters);
    fetchSales(currentPage, currentFilters);
  }, [searchParams]);

  const fetchSales = async (page: number = 1, currentFilters: SalesFilters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });

      if (currentFilters.startDate) params.append('startDate', currentFilters.startDate);
      if (currentFilters.endDate) params.append('endDate', currentFilters.endDate);
      if (currentFilters.status) params.append('status', currentFilters.status);
      if (currentFilters.paymentStatus) params.append('paymentStatus', currentFilters.paymentStatus);

      const response = await axios.get(`/admin/sales?${params.toString()}`);
      
      if (response.data.success) {
        setSales(response.data.sales || []);
        setSummary(response.data.summary || {
          totalSales: 0,
          totalDiscounts: 0,
          totalHelperEarnings: 0,
          totalOrders: 0,
          averageOrderValue: 0
        });
        setPagination(response.data.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        });
      } else {
        setError('Invalid response format');
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push('/admin/login');
        return;
      }
      setError(err.message || 'Failed to fetch sales data');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltersChange = (newFilters: SalesFilters) => {
    setFilters(newFilters);
    
    // Update URL with new filters
    const params = new URLSearchParams();
    if (newFilters.startDate) params.append('startDate', newFilters.startDate);
    if (newFilters.endDate) params.append('endDate', newFilters.endDate);
    if (newFilters.status) params.append('status', newFilters.status);
    if (newFilters.paymentStatus) params.append('paymentStatus', newFilters.paymentStatus);
    
    router.push(`/admin/sales?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', newPage.toString());
      router.push(`/admin/sales?${params.toString()}`);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={error} />;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Sales Management</h1>
        <p className="text-gray-600 mt-2">View and analyze sales data with detailed insights</p>
      </div>

      <FilterControls 
        onFiltersChange={handleFiltersChange}
        currentFilters={filters}
      />

      <ExportControls 
        sales={sales}
        summary={summary}
        filters={filters}
      />

      <SalesTable 
        sales={sales}
        summary={summary}
        pagination={pagination}
      />

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-6 flex justify-center">
          <nav className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  page === pagination.page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </nav>
        </div>
      )}
    </div>
  );
} 