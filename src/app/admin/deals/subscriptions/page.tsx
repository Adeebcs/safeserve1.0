"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SubscriptionHeader from './SubscriptionHeader';
import SubscriptionSearchBar from './SubscriptionSearchBar';
import SubscriptionTable from './SubscriptionTable';
import SubscriptionPagination from './SubscriptionPagination';
import { SubscriptionPlan, PaginationInfo } from './types';

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionPlan[]>([]);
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
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/subscriptions');
      const data = await res.json();
      if (data.success) {
        const mapped = data.plans.map((plan: any) => ({
          ...plan,
          duration: plan.durationDays ?? plan.duration_days ?? plan.duration // handle all possible backend field names
        }));
        console.log('Mapped subscriptions:', mapped);
        setSubscriptions(mapped);
        setPagination(data.pagination || {
          total: data.plans.length,
          page: 1,
          limit: 10,
          totalPages: Math.ceil(data.plans.length / 10)
        });
      } else {
        setError('Failed to fetch subscription plans');
      }
    } catch (err) {
      setError('Failed to fetch subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/deals/subscriptions/${id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this subscription? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/admin/subscriptions/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          setSubscriptions(prev => prev.filter(sub => sub._id !== id));
        } else {
          setError('Failed to delete subscription');
        }
      } catch (err) {
        setError('Failed to delete subscription');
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
      <div className="max-w-7xl mx-auto py-10">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10">
      <SubscriptionHeader />
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}
      <SubscriptionSearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
      <SubscriptionTable subscriptions={subscriptions} onEdit={handleEdit} onDelete={handleDelete} />
      <SubscriptionPagination pagination={pagination} onPageChange={handlePageChange} />
    </div>
  );
} 