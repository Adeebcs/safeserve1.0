'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';

interface Service {
  _id: string;
  name: string;
  description: string;
  unit: string;
  regularPrice: number;
  actualPrice?: number;
  categoryId: {
    _id: string;
    name: string;
  };
  isDeleted: boolean;
}

export default function ServiceDetails({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = use(params);

  useEffect(() => {
    fetchServiceDetails();
  }, [id]);

  const fetchServiceDetails = async () => {
    try {
      console.log('Fetching service details for ID:', id);
      const response = await fetch(`/api/services/${id}`);
      const data = await response.json();
      
      if (!response.ok) {
        console.error('Error response:', data);
        throw new Error(data.error || 'Failed to fetch service details');
      }
      
      console.log('Fetched service details:', data);
      
      // Extract service from the response
      const serviceData = data.service;
      
      // Ensure we have all required fields
      if (!serviceData || !serviceData.name || !serviceData.categoryId) {
        console.error('Invalid service data:', serviceData);
        throw new Error('Invalid service data received');
      }
      
      setService(serviceData);
    } catch (err: any) {
      console.error('Error fetching service:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add logging for service state
  useEffect(() => {
    console.log('Current service state:', service);
  }, [service]);

  const handleDelete = async () => {
    if (!service) return;
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      const response = await fetch(`/api/services/${service._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: true }),
      });

      if (!response.ok) throw new Error('Failed to delete service');
      
      setService({ ...service, isDeleted: true });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRestore = async () => {
    if (!service) return;
    try {
      const response = await fetch(`/api/services/${service._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: false }),
      });
      if (!response.ok) throw new Error('Failed to restore service');
      setService({ ...service, isDeleted: false });
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!service) {
    console.log('No service data available');
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Service not found</h2>
        <button
          onClick={() => router.push('/admin/services')}
          className="mt-4 text-indigo-600 hover:text-indigo-900"
        >
          Back to Services
        </button>
      </div>
    );
  }

  console.log('Rendering service details:', service);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Service Details</h1>
        <div className="space-x-4">
          <button
            onClick={() => router.push(`/admin/services/${service._id}/edit`)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Edit Service
          </button>
          <button
            onClick={() => router.push('/admin/services')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Back to Services
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Name</h3>
              <p className="mt-1 text-gray-600">{service.name || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Category</h3>
              <p className="mt-1 text-gray-600">{service.categoryId?.name || 'Uncategorized'}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Unit</h3>
              <p className="mt-1 text-gray-600">{service.unit || 'N/A'}</p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Regular Price</h3>
              <p className="mt-1 text-gray-600">₹{service.regularPrice || 'N/A'}</p>
            </div>
            {service.actualPrice && (
              <div>
                <h3 className="text-lg font-medium text-gray-900">Actual Price</h3>
                <p className="mt-1 text-gray-600">₹{service.actualPrice}</p>
              </div>
            )}
            <div className="col-span-2">
              <h3 className="text-lg font-medium text-gray-900">Description</h3>
              <p className="mt-1 text-gray-600">{service.description || 'N/A'}</p>
            </div>
          </div>

          <div className="mt-8">
            {service.isDeleted ? (
              <button
                onClick={handleRestore}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 mr-2"
              >
                Restore
              </button>
            ) : (
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 mr-2"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 