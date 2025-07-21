'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { User } from './types';
import { useAdminData } from '@/hooks/useAdminData';
import SearchBar from '@/components/admin/SearchBar';
import Pagination from '@/components/admin/Pagination';
import { EyeIcon, TrashIcon, ShieldCheckIcon, ShieldExclamationIcon } from '@heroicons/react/24/outline';

export default function AdminUsers() {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState('');

  // Use the reusable hook for data fetching
  const { data: users, loading, error, pagination, refetch } = useAdminData<User>({
    apiEndpoint: '/admin/users',
    defaultLimit: 10
  });

  const toggleBlockUser = async (userId: string, currentBlockedStatus: boolean) => {
    const action = currentBlockedStatus ? 'unblock' : 'block';
    const userName = users.find(user => user._id === userId)?.name || 'this user';
    if (!confirm(`Are you sure you want to ${action} ${userName}?`)) {
      return;
    }
    try {
      setSuccessMessage('');
      const response = await axios.post(`/admin/users/${userId}/toggle-block`);
      if (response.data.success) {
        setSuccessMessage(response.data.message || 'User status updated successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error(response.data.error || 'Failed to toggle user block status');
      }
    } catch (error: any) {
      console.error('Error toggling user block:', error);
    }
  };

  const deleteUser = async (userId: string) => {
    const userName = users.find(user => user._id === userId)?.name || 'this user';
    if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) {
      return;
    }
    try {
      setSuccessMessage('');
      const response = await axios.delete(`/admin/users/${userId}?softDelete=true`);
      if (response.data.success) {
        setSuccessMessage('User deleted successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error(response.data.error || 'Failed to delete user');
      }
    } catch (error: any) {
      console.error('Error deleting user:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <Link
          href="/admin/dashboard"
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar placeholder="Search users..." />
      </div>

      {/* Users Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Joined
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user._id} className={user.isBlocked ? 'bg-red-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {user.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.role}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{user.email}</div>
                  <div className="text-sm text-gray-500">{user.phoneNumber || 'No phone'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.isBlocked 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {user.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/admin/users/${user._id}`)}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleBlockUser(user._id, user.isBlocked)}
                      className={user.isBlocked ? "text-green-600 hover:text-green-900" : "text-yellow-600 hover:text-yellow-900"}
                      title={user.isBlocked ? "Unblock" : "Block"}
                    >
                      {user.isBlocked ? <ShieldCheckIcon className="w-4 h-4" /> : <ShieldExclamationIcon className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteUser(user._id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-6">
        <Pagination pagination={pagination} />
      </div>
    </div>
  );
} 