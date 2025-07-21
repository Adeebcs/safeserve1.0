'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { Category } from './types';
import { useAdminData } from '@/hooks/useAdminData';
import SearchBar from '@/components/admin/SearchBar';
import Pagination from '@/components/admin/Pagination';
import { EyeIcon, PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function CategoriesPage() {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState('');

  // Use the reusable hook for data fetching
  const { data: categories, loading, error, pagination, refetch } = useAdminData<Category>({
    apiEndpoint: '/admin/categories',
    defaultLimit: 10
  });

  const handleDelete = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await axios.patch(`/categories/${categoryId}`, {
        isDeleted: true
      });

      if (response.data.success) {
        setSuccessMessage('Category deleted successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Failed to delete category');
      }
    } catch (err: any) {
      console.error('Error deleting category:', err);
    }
  };

  const handleRestore = async (categoryId: string) => {
    if (!confirm('Are you sure you want to restore this category?')) return;

    try {
      const response = await axios.patch(`/categories/${categoryId}`, {
        isDeleted: false
      });

      if (response.data.success) {
        setSuccessMessage('Category restored successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Failed to restore category');
      }
    } catch (err: any) {
      console.error('Error restoring category:', err);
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
        <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
        <div className="flex gap-2">
          <button
            onClick={() => router.push('/admin/categories/new')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <PlusIcon className="w-4 h-4" />
            Add Category
          </button>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {successMessage}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar placeholder="Search categories..." />
      </div>

      {/* Categories Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {categories.map((category) => (
              <tr key={category._id} className={category.isDeleted ? 'bg-red-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {category.name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500 truncate max-w-xs">
                    {category.description || 'No description'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    category.isDeleted 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {category.isDeleted ? 'Deleted' : 'Active'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/admin/categories/${category._id}`)}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => router.push(`/admin/categories/${category._id}/edit`)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    {category.isDeleted ? (
                      <button
                        onClick={() => handleRestore(category._id)}
                        className="text-green-600 hover:text-green-900"
                        title="Restore"
                      >
                        Restore
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(category._id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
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