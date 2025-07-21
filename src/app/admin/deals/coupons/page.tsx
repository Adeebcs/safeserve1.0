"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CouponHeader from './CouponHeader';
import CouponSearchBar from './CouponSearchBar';
import CouponTable from './CouponTable';
import CouponPagination from './CouponPagination';
import { Coupon, PaginationInfo } from './types';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const router = useRouter();

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/coupons');
      const data = await res.json();
      if (data.success) {
        setCoupons(data.coupons);
        setPagination(data.pagination || {
          total: data.coupons.length,
          page: 1,
          limit: 10,
          totalPages: Math.ceil(data.coupons.length / 10)
        });
      } else setError('Failed to fetch coupons');
    } catch (err) {
      setError('Failed to fetch coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/deals/coupons/${id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this coupon? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/admin/coupons/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          // Remove the coupon from the local state
          setCoupons(prev => prev.filter(coupon => coupon._id !== id));
        } else {
          setError('Failed to delete coupon');
        }
      } catch (err) {
        setError('Failed to delete coupon');
      }
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    // Optionally, implement search logic here
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    // Optionally, implement pagination logic here
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-10">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10">
      <CouponHeader />
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}
      <CouponSearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
      <CouponTable coupons={coupons} onEdit={handleEdit} onDelete={handleDelete} />
      <CouponPagination pagination={pagination} onPageChange={handlePageChange} />
    </div>
  );
} 