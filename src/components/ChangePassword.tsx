'use client';

import { useState } from 'react';
import { validation, ValidationError, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';

interface ChangePasswordProps {
  onClose: () => void;
}

export default function ChangePassword({ onClose }: ChangePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationError[]>([]);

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
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          oldPassword: validation.trim(currentPassword),
          newPassword: validation.trim(newPassword),
        }),
      });

      const data = await response.json();
      console.log('Change password response:', data);

      if (!response.ok) {
        console.error('Change password failed:', data);
        throw new Error(data.message || 'Failed to change password');
      }

      console.log('Password changed successfully');
      onClose();
    } catch (err: any) {
      console.error('Change password error:', err);
      setErrors([{ field: 'general', message: err.message }]);
    }
  };

  const getFieldError = (fieldName: string) => {
    return errors.find(error => error.field === fieldName)?.message;
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
      <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-black">Change Password</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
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
                onClick={onClose}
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
  );
} 