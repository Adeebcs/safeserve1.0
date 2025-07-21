'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validation, ValidationError, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';
import UserHeader from '@/components/UserHeader';
import { userFetchJson } from '@/lib/userFetch';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const validateChangePasswordForm = () => {
    const values = { currentPassword, newPassword, confirmPassword };
    const rules = {
      currentPassword: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Current password should not have leading or trailing spaces'
        }
      ],
      newPassword: [
        validation.isRequired,
        validation.isValidPassword,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'New password should not have leading or trailing spaces'
        },
        {
          validator: (value: string) => value !== currentPassword,
          message: 'New password must be different from current password'
        }
      ],
      confirmPassword: [
        validation.isRequired,
        {
          validator: (value: string) => validation.doMatch(value, newPassword),
          message: 'Passwords do not match'
        }
      ]
    };

    const validationErrors = validateForm(values, rules);
    setErrors(validationErrors);
    
    // Show toast for validation errors
    if (validationErrors.length > 0) {
      const firstError = validationErrors[0];
      showWarning(firstError.message);
    }
    
    return validationErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateChangePasswordForm()) {
      return;
    }

    try {
      console.log('Sending change password request...');
      const data = await userFetchJson('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          oldPassword: validation.trim(currentPassword),
          newPassword: validation.trim(newPassword),
        }),
      });
      console.log('Change password response:', data);

      if (!data.success) {
        console.error('Change password failed:', data);
        throw new Error(data.message || 'Failed to change password');
      }

      console.log('Password changed successfully');
      router.push('/user/dashboard');
    } catch (err: any) {
      console.error('Change password error:', err);
      setErrors([{ field: 'general', message: err.message }]);
    }
  };

  const getFieldError = (fieldName: string) => {
    return errors.find(error => error.field === fieldName)?.message;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-black">Change Password</h2>
              <p className="mt-1 text-sm text-gray-600">
                Update your password to keep your account secure
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {getFieldError('general') && (
                <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {getFieldError('general')}
                </div>
              )}
              <div className="mb-4">
                <label htmlFor="currentPassword" className="block text-sm font-medium text-black mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  id="currentPassword"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`w-full px-3 py-2 border ${
                    getFieldError('currentPassword') ? 'border-red-500' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900`}
                />
                {getFieldError('currentPassword') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('currentPassword')}</p>
                )}
              </div>
              <div className="mb-4">
                <label htmlFor="newPassword" className="block text-sm font-medium text-black mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3 py-2 border ${
                    getFieldError('newPassword') ? 'border-red-500' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900`}
                />
                {getFieldError('newPassword') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('newPassword')}</p>
                )}
              </div>
              <div className="mb-4">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-black mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3 py-2 border ${
                    getFieldError('confirmPassword') ? 'border-red-500' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900`}
                />
                {getFieldError('confirmPassword') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('confirmPassword')}</p>
                )}
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-4 py-2 text-sm font-medium text-black bg-gray-100 hover:bg-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
} 