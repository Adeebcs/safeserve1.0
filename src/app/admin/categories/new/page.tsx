'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validation, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';
import CategoryFormHeader from '../CategoryFormHeader';
import CategoryForm from '../CategoryForm';
import ErrorAlert from '../ErrorAlert';

export default function NewCategory() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    setLoading(true);
    setError('');

    if (!validateCategoryForm()) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create category');
      }

      router.push('/admin/categories');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <CategoryFormHeader title="Add New Category" />
      <ErrorAlert error={error} />
      <CategoryForm
        formData={formData}
        onInputChange={handleInputChange}
        onSubmit={handleSubmit}
        loading={loading}
        submitText="Create Category"
      />
    </div>
  );
} 