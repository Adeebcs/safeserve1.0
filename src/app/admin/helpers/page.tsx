'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { Helper } from './types';
import { useAdminData } from '@/hooks/useAdminData';
import SearchBar from '@/components/admin/SearchBar';
import Pagination from '@/components/admin/Pagination';
import { EyeIcon, TrashIcon, ShieldCheckIcon, ShieldExclamationIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function HelpersList() {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    helperId: string;
    action: 'block' | 'verify' | null;
    currentStatus: boolean;
  }>({ open: false, helperId: '', action: null, currentStatus: false });

  // Use the reusable hook for data fetching
  const { data: helpers, loading, error, pagination, refetch } = useAdminData<Helper>({
    apiEndpoint: '/admin/helpers',
    defaultLimit: 10
  });

  const handleBlockToggle = async (helperId: string, currentBlockedStatus: boolean) => {
    const action = currentBlockedStatus ? 'unblock' : 'block';
    const helperName = helpers.find(helper => helper._id === helperId)?.name || 'this helper';
    if (!confirm(`Are you sure you want to ${action} ${helperName}?`)) {
      return;
    }
    try {
      setSuccessMessage('');
      const response = await axios.post(`/admin/helpers/${helperId}/toggle-block`);
      if (response.data.success) {
        setSuccessMessage(response.data.message || 'Helper status updated successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error(response.data.error || 'Failed to toggle helper block status');
      }
    } catch (error: any) {
      console.error('Error toggling helper block:', error);
    }
  };

  const handleVerifyToggle = async (helperId: string, currentVerifiedStatus: boolean) => {
    const action = currentVerifiedStatus ? 'unverify' : 'verify';
    const helperName = helpers.find(helper => helper._id === helperId)?.name || 'this helper';
    if (!confirm(`Are you sure you want to ${action} ${helperName}?`)) {
      return;
    }
    try {
      setSuccessMessage('');
      const response = await axios.post(`/admin/helpers/${helperId}/toggle-verify`);
      if (response.data.success) {
        setSuccessMessage(response.data.message || 'Helper verification status updated successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error(response.data.error || 'Failed to toggle helper verification status');
      }
    } catch (error: any) {
      console.error('Error toggling helper verification:', error);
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
        <h1 className="text-2xl font-bold text-gray-900">Helper Management</h1>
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
        <SearchBar placeholder="Search helpers..." />
      </div>

      {/* Helpers Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Helper
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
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
            {helpers.map((helper) => (
              <tr key={helper._id} className={helper.isBlocked ? 'bg-red-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {helper.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {helper.experience || 'No experience listed'}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{helper.email}</div>
                  <div className="text-sm text-gray-500">{helper.phoneNumber || 'No phone'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col space-y-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      helper.isBlocked 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {helper.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      helper.isVerified 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {helper.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {helper.rating ? `${helper.rating.toFixed(1)} (${helper.totalRatings || 0})` : 'No ratings'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(helper.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/admin/helpers/${helper._id}`)}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleVerifyToggle(helper._id, helper.isVerified)}
                      className={helper.isVerified ? "text-yellow-600 hover:text-yellow-900" : "text-green-600 hover:text-green-900"}
                      title={helper.isVerified ? "Unverify" : "Verify"}
                    >
                      {helper.isVerified ? <XCircleIcon className="w-4 h-4" /> : <CheckCircleIcon className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleBlockToggle(helper._id, helper.isBlocked)}
                      className={helper.isBlocked ? "text-green-600 hover:text-green-900" : "text-yellow-600 hover:text-yellow-900"}
                      title={helper.isBlocked ? "Unblock" : "Block"}
                    >
                      {helper.isBlocked ? <ShieldCheckIcon className="w-4 h-4" /> : <ShieldExclamationIcon className="w-4 h-4" />}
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