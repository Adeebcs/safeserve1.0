'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';



// Dynamically import VideoCall component with no SSR
const VideoCall = dynamic(() => {
  console.log('Dynamic import of VideoCall component started');
  
  // Add a timeout to the import
  const importPromise = import('./VideoCall');
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Import timeout')), 10000); // 10 second timeout
  });
  
  return Promise.race([importPromise, timeoutPromise]).then(module => {
    console.log('VideoCall component imported successfully:', module);
    return module;
  }).catch(error => {
    console.error('Error importing VideoCall component:', error);
    throw error; // Re-throw the error since we don't have a fallback
  });
}, {
  ssr: false,
  loading: () => {
    console.log('VideoCall loading component rendered');
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-blue-900/20 border border-blue-500 rounded-lg p-6 max-w-md w-full">
          <div className="flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          </div>
          <h2 className="text-xl font-semibold mb-2 text-blue-400">Loading Video Call</h2>
          <p className="text-blue-300 text-center">Please wait while we load the video call interface...</p>
        </div>
      </div>
    );
  },
});

interface VideoCallWrapperProps {
  roomID: string;
  userID: string;
  userName: string;
  userRole: 'user' | 'helper';
  onCallEnd?: () => void;
  onError?: (error: string) => void;
}

export default function VideoCallWrapper(props: VideoCallWrapperProps) {
  console.log('VideoCallWrapper rendered with props:', props);
  
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-blue-900/20 border border-blue-500 rounded-lg p-6 max-w-md w-full">
          <div className="flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          </div>
          <h2 className="text-xl font-semibold mb-2 text-blue-400">Loading Video Call</h2>
          <p className="text-blue-300 text-center">Please wait while we load the video call interface...</p>
        </div>
      </div>
    }>
      <VideoCall {...props} />
    </Suspense>
  );
} 