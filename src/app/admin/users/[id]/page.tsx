'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { User } from './types';
import UserInfoSection from './UserInfoSection';
import UserStatusBadge from './UserStatusBadge';
import UserBlockButton from './UserBlockButton';
import UserDetailHeader from './UserDetailHeader';
import ErrorAlert from './ErrorAlert';

export default function UserDetails({ params }: { params: Promise<{ id: string }> }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const resolvedParams = use(params);

  useEffect(() => {
    fetchUserDetails();
  }, [resolvedParams.id]);

  const fetchUserDetails = async () => {
    try {
      const response = await axios.get(`/admin/users/${resolvedParams.id}`);
      if (response.data.success) {
        setUser(response.data.user);
      } else {
        throw new Error(response.data.error || 'Failed to fetch user details');
      }
    } catch (error: any) {
      setError(error.response?.data?.error || error.message || 'Failed to fetch user details');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockToggle = async () => {
    if (!user) return;
    try {
      const response = await axios.post(`/admin/users/${resolvedParams.id}/toggle-block`);
      if (response.data.success) {
        setUser({ ...user, isBlocked: !user.isBlocked });
      } else {
        throw new Error(response.data.error || 'Failed to update user status');
      }
    } catch (error: any) {
      setError(error.response?.data?.error || error.message || 'Failed to update user status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">User not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <UserDetailHeader />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <ErrorAlert error={error} />
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">User Information</h3>
          </div>
          <div className="border-t border-gray-200">
            <UserInfoSection user={user} />
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-700">Status</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                <UserStatusBadge isBlocked={user.isBlocked} />
              </dd>
            </div>
          </div>
          <div className="px-4 py-5 sm:px-6">
            <UserBlockButton isBlocked={user.isBlocked} onToggle={handleBlockToggle} />
          </div>
        </div>
      </main>
    </div>
  );
} 