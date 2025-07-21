'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { useAdminData } from '@/hooks/useAdminData';
import SearchBar from '@/components/admin/SearchBar';
import Pagination from '@/components/admin/Pagination';
import { MagnifyingGlassIcon, PencilIcon, TrashIcon, EyeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface Service {
  _id: string;
  name: string;
  description: string;
  categoryId: {
    _id: string;
    name: string;
  };
  isDeleted: boolean;
  regularPrice: number;
  actualPrice?: number;
  rating?: number;
  totalRatings?: number;
}

interface Category {
  _id: string;
  name: string;
}

export default function ServicesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Use the reusable hook for data fetching
  const { data: services, loading, error, pagination, refetch } = useAdminData<Service>({
    apiEndpoint: '/admin/services',
    defaultLimit: 10,
    additionalParams: selectedCategory ? { categoryId: selectedCategory } : {}
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/categories');
      if (response.data.success) {
        setCategories(response.data.categories || []);
      }
    } catch (err: any) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleDelete = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      const response = await axios.patch(`/services/${serviceId}`, {
        isDeleted: true
      });

      if (response.data.success) {
        setSuccessMessage('Service deleted successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Failed to delete service');
      }
    } catch (err: any) {
      console.error('Error deleting service:', err);
    }
  };

  const handleRestore = async (serviceId: string) => {
    if (!confirm('Are you sure you want to restore this service?')) return;

    try {
      const response = await axios.patch(`/services/${serviceId}`, {
        isDeleted: false
      });

      if (response.data.success) {
        setSuccessMessage('Service restored successfully');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Failed to restore service');
      }
    } catch (err: any) {
      console.error('Error restoring service:', err);
    }
  };

  const handleView = (serviceId: string) => {
    router.push(`/admin/services/${serviceId}`);
  };

  const handleEdit = (serviceId: string) => {
    router.push(`/admin/services/${serviceId}/edit`);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Service Management</h1>
        <div className="flex gap-2">
          <button
            onClick={() => router.push('/admin/services/new')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          >
            Add New Service
          </button>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} />}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <SearchBar placeholder="Search services..." />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Services Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Service
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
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
            {services.map((service) => (
              <tr key={service._id} className={service.isDeleted ? 'bg-red-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {service.name}
                      </div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {service.description}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {service.categoryId?.name || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ₹{service.actualPrice || service.regularPrice}
                  {service.actualPrice && service.actualPrice !== service.regularPrice && (
                    <span className="text-gray-500 line-through ml-2">₹{service.regularPrice}</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {service.rating ? `${service.rating.toFixed(1)} (${service.totalRatings || 0})` : 'No ratings'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    service.isDeleted 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {service.isDeleted ? 'Deleted' : 'Active'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleView(service._id)}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(service._id)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    {service.isDeleted ? (
                      <button
                        onClick={() => handleRestore(service._id)}
                        className="text-green-600 hover:text-green-900"
                        title="Restore"
                      >
                        <ArrowPathIcon className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(service._id)}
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

// Loading and Error components
function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
    </div>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
      {message}
    </div>
  );
} 