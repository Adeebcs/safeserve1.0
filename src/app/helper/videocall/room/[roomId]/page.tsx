'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VideoCallWrapper from '@/components/VideoCallWrapper';
import VideoCallHelperHeader from '@/components/VideoCallHelperHeader';
import { userFetchJson } from '@/lib/userFetch';

interface HelperData {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function HelperVideoCallPage() {
  const params = useParams();
  const router = useRouter();
  const [helper, setHelper] = useState<HelperData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const roomId = params.roomId as string;

  useEffect(() => {
    const fetchHelper = async () => {
      try {
        const helperData = await userFetchJson('/api/auth/me');
        console.log('Helper data received:', helperData); // Debug log
        setHelper(helperData.user); // Access the user object from the response
      } catch (err) {
        console.error('Error fetching helper:', err);
        setError('Authentication required');
        router.push('/helper/login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHelper();
  }, [router]);

  const handleCallEnd = () => {
    router.push('/helper/chats');
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  if (error || !helper) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-red-400">Error</h2>
          <p className="text-red-300 mb-4">{error || 'Helper not found'}</p>
          <button
            onClick={() => router.push('/helper/chats')}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Chats
          </button>
        </div>
      </div>
    );
  }

  if (helper.role !== 'helper') {
    console.log('Helper role check failed. Expected: helper, Got:', helper.role); // Debug log
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-yellow-900/20 border border-yellow-500 rounded-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-yellow-400">Access Denied</h2>
          <p className="text-yellow-300 mb-4">This page is only for helpers. Current role: {helper.role}</p>
          <button
            onClick={() => router.push('/helper/chats')}
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Chats
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <VideoCallHelperHeader />
      <VideoCallWrapper
        roomID={roomId}
        userID={helper.id}
        userName={helper.name}
        userRole="helper"
        onCallEnd={handleCallEnd}
        onError={handleError}
      />
    </div>
  );
} 