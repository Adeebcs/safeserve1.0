'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { Helper } from './types';
import HelperInfoSection from './HelperInfoSection';
import HelperStatusBadges from './HelperStatusBadges';
import HelperBlockButton from './HelperBlockButton';
import HelperVerifyButton from './HelperVerifyButton';
import HelperAttachments from './HelperAttachments';
import HelperDetailHeader from './HelperDetailHeader';
import ErrorAlert from './ErrorAlert';

export default function HelperDetails({ params }: { params: Promise<{ id: string }> }) {
  const [helper, setHelper] = useState<Helper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  const resolvedParams = use(params);

  useEffect(() => {
    fetchHelperDetails();
  }, [resolvedParams.id]);

  const fetchHelperDetails = async () => {
    try {
      const response = await axios.get(`/admin/helpers/${resolvedParams.id}`);
      setHelper(response.data);
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || 'Failed to fetch helper details');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockToggle = async () => {
    if (!helper) return;
    try {
      const response = await axios.post(`/admin/helpers/${resolvedParams.id}/toggle-block`, {
        isBlocked: !helper.isBlocked
      });
      if (response.data.success) {
        setHelper({ ...helper, isBlocked: !helper.isBlocked });
      } else {
        throw new Error(response.data.message || 'Failed to update helper status');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || 'Failed to update helper status');
    }
  };

  const handleVerifyToggle = async () => {
    if (!helper) return;
    try {
      const response = await axios.post(`/admin/helpers/${resolvedParams.id}/toggle-verify`, {
        isVerified: !helper.isVerified
      });
      if (response.data.success) {
        setHelper({ ...helper, isVerified: !helper.isVerified });
      } else {
        throw new Error(response.data.message || 'Failed to update helper verification status');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || 'Failed to update helper verification status');
    }
  };

  const handleAttachmentClick = async (filename: string) => {
    try {
      const response = await axios.get(`/admin/helpers/${resolvedParams.id}/attachments/${filename}`, {
        responseType: 'blob'
      });
      const blob = response.data;
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      setError(error.response?.data?.error || error.message || 'Failed to fetch attachment');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!helper) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">Helper not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <HelperDetailHeader />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <ErrorAlert error={error} />
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Helper Information</h3>
          </div>
          <div className="border-t border-gray-200">
            <HelperInfoSection helper={helper} />
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-700">Status & Verification</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                <HelperStatusBadges isBlocked={helper.isBlocked} isVerified={helper.isVerified} />
              </dd>
            </div>
          </div>
          <div className="px-4 py-5 sm:px-6 flex flex-wrap gap-2">
            <HelperBlockButton isBlocked={helper.isBlocked} onToggle={handleBlockToggle} />
            <HelperVerifyButton isVerified={helper.isVerified} onToggle={handleVerifyToggle} />
          </div>
        </div>
        <HelperAttachments attachments={helper.attachments} onView={handleAttachmentClick} />
      </main>
    </div>
  );
} 