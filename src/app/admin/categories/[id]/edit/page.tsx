'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import { validation, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';
import CategoryFormHeader from '../../CategoryFormHeader';
import CategoryForm from '../../CategoryForm';
import ErrorAlert from '../../ErrorAlert';
import LoadingSpinner from '../../LoadingSpinner';

interface Category {
  _id: string;
  name: string;
  description?: string;
}

export default function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [formData, setFormData] = useState<Category>({
    _id: '',
    name: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategoryDetails();
  }, [id]);

  const fetchCategoryDetails = async () => {
    try {
      const response = await fetch(`/api/categories/${id}`);
      if (!response.ok) throw new Error('Failed to fetch category details');
      const data = await response.json();
      setFormData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateCategoryForm = () => {
    const rules = {
      name: [
        validation.isRequired,
        (value: string) => validation.hasMinLength(value, 2),
        (value: string) => validation.hasMaxLength(value, 50),
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Name should not have leading or trailing spaces'
        }
      ],
      description: [
        (value: string) => validation.hasMaxLength(value, 500)
      ]
    };

    const validationErrors = validateForm({
      name: formData.name,
      description: formData.description
    }, rules);

    if (validationErrors.length > 0) {
      const errorMsg = validationErrors[0].message;
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    if (!validateCategoryForm()) {
      setSaving(false);
      return;
    }

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update category');
      }

      router.push('/admin/categories');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <CategoryFormHeader title="Edit Category" />
      <ErrorAlert error={error} />
      <CategoryForm
        formData={formData}
        onInputChange={handleInputChange}
        onSubmit={handleSubmit}
        loading={saving}
        submitText="Save Changes"
      />
    </div>
  );
} 