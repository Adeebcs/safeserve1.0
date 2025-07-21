'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validation, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';

interface Category {
  _id: string;
  name: string;
}

export default function NewService() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unit: '',
    regularPrice: 0,
    actualPrice: 0,
    categoryId: ''
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const validateServiceForm = () => {
    const rules = {
      name: [
        validation.isRequired,
        (value: string) => validation.hasMinLength(value, 2),
        (value: string) => validation.hasMaxLength(value, 100),
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Name should not have leading or trailing spaces'
        }
      ],
      unit: [
        validation.isRequired,
        (value: string) => validation.hasMinLength(value, 1),
        (value: string) => validation.hasMaxLength(value, 20),
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Unit should not have leading or trailing spaces'
        }
      ],
      regularPrice: [
        validation.isRequired,
        validation.isNumber,
        validation.isPositiveNumber
      ],
      categoryId: [
        validation.isRequired
      ]
    };

    const validationErrors = validateForm({
      name: formData.name,
      unit: formData.unit,
      regularPrice: String(formData.regularPrice),
      categoryId: formData.categoryId
    }, rules);

    if (validationErrors.length > 0) {
      const errorMsg = validationErrors[0].message;
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }

    // Additional validation for actual price if provided
    if (formData.actualPrice > 0 && formData.actualPrice >= formData.regularPrice) {
      const errorMsg = 'Actual price must be less than regular price';
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateServiceForm()) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create service');
      }

      router.push('/admin/services');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Add New Service</h1>
        <button
          onClick={() => router.push('/admin/services')}
          className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
        >
          Back to Services
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-black">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
              placeholder="Enter service name"
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Category *</label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Unit *</label>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
              placeholder="e.g., hour, session, item"
              maxLength={20}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Regular Price *</label>
            <input
              type="number"
              value={formData.regularPrice}
              onChange={(e) => setFormData({ ...formData, regularPrice: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
              placeholder="0.00"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Actual Price (Optional)</label>
            <input
              type="number"
              value={formData.actualPrice}
              onChange={(e) => setFormData({ ...formData, actualPrice: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
              placeholder="0.00"
              min="0"
              step="0.01"
            />
            <p className="text-xs text-gray-500 mt-1">Must be less than regular price</p>
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-black">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black"
              placeholder="Enter service description"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">{formData.description.length}/500 characters</p>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Service'}
          </button>
        </div>
      </form>
    </div>
  );
} 