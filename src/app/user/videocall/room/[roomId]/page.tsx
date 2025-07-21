'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VideoCallWrapper from '@/components/VideoCallWrapper';
import VideoCallUserHeader from '@/components/VideoCallUserHeader';
import { userFetchJson } from '@/lib/userFetch';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function UserVideoCallPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const roomId = params.roomId as string;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await userFetchJson('/api/auth/me');
        console.log('User data received:', userData); // Debug log
        setUser(userData.user); // Access the user object from the response
      } catch (err) {
        console.error('Error fetching user:', err);
        setError('Authentication required');
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleCallEnd = () => {
    router.push('/user/chats');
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

  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-red-400">Error</h2>
          <p className="text-red-300 mb-4">{error || 'User not found'}</p>
          <button
            onClick={() => router.push('/user/chats')}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Chats
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'user') {
    console.log('User role check failed. Expected: user, Got:', user.role); // Debug log
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-yellow-900/20 border border-yellow-500 rounded-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-yellow-400">Access Denied</h2>
          <p className="text-yellow-300 mb-4">This page is only for users. Current role: {user.role}</p>
          <button
            onClick={() => router.push('/user/chats')}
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
      <VideoCallUserHeader />
      <VideoCallWrapper
        roomID={roomId}
        userID={user.id}
        userName={user.name}
        userRole="user"
        onCallEnd={handleCallEnd}
        onError={handleError}
      />
    </div>
  );
} 