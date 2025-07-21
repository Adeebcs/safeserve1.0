'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

interface VideoCallProps {
  roomID: string;
  userID: string;
  userName: string;
  userRole: 'user' | 'helper';
  onCallEnd?: () => void;
  onError?: (error: string) => void;
}

export default function VideoCall({ 
  roomID, 
  userID, 
  userName, 
  userRole, 
  onCallEnd, 
  onError 
}: VideoCallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isWaitingForHelper, setIsWaitingForHelper] = useState(false);
  const [participantCount, setParticipantCount] = useState(0);

  // Check if we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Start video call when container is ready
  useEffect(() => {
    if (!isClient) {
      return;
    }

    let zp: any = null;
    let isMounted = true;

    // Wait for container to be ready with retry mechanism
    const waitForContainer = async (maxRetries = 10) => {
      for (let i = 0; i < maxRetries; i++) {
        if (containerRef.current) {
          console.log('Container is ready on attempt', i + 1, ':', {
            container: containerRef.current,
            containerType: typeof containerRef.current,
            containerTagName: containerRef.current.tagName,
            containerClassName: containerRef.current.className
          });
          return true;
        }
        console.log('Container not ready yet, retrying... (attempt', i + 1, 'of', maxRetries, ')');
        await new Promise(resolve => setTimeout(resolve, 500)); // Wait 500ms between retries
      }
      console.error('Container never became ready after', maxRetries, 'attempts');
      return false;
    };

    const timer = setTimeout(async () => {
      const containerReady = await waitForContainer();
      if (!containerReady) {
        console.error('Failed to get container ready, aborting video call');
        if (isMounted) {
          setError('Failed to initialize video call container');
          setIsLoading(false);
        }
        return;
      }
      
      // Container is ready, start the call
      const startCall = async () => {
        try {
          setIsLoading(true);
          setError(null);

          // Dynamically import ZegoCloud SDK
          console.log('Importing ZegoCloud SDK...');
          const { ZegoUIKitPrebuilt } = await import('@zegocloud/zego-uikit-prebuilt');
          console.log('ZegoCloud SDK imported successfully');

          // Try using ZegoCloud SDK's built-in token generation first
          console.log('Attempting to use ZegoCloud SDK built-in token generation');
          let token;
          let appID = 1509824251;
          
          try {
            // Use SDK's built-in token generation for TEST (not production)
            token = ZegoUIKitPrebuilt.generateKitTokenForTest(
              appID,
              'd9fcbb82350e98667c17e92e1e9cc5f4', // Server Secret for test
              roomID,
              userID,
              userName
            );
            console.log('Token generated using SDK test method');
          } catch (error) {
            console.error('SDK token generation failed, trying backend:', error);
            
            // Fallback to backend token generation
            console.log('Fetching Zego token from backend for:', { userID, roomID, userName });
            const res = await fetch(
              `/api/zego/token?userID=${userID}&roomID=${roomID}&userName=${userName}`
            );

            if (!res.ok) {
              const errorText = await res.text();
              console.error('Token fetch failed:', res.status, errorText);
              throw new Error(`Failed to get token: ${res.status} ${errorText}`);
            }

            const tokenData = await res.json();
            console.log('Token received from backend:', { 
              appID: tokenData.appID, 
              userID: tokenData.userID, 
              roomID: tokenData.roomID,
              tokenLength: tokenData.token?.length || 0,
              tokenPreview: tokenData.token?.substring(0, 50) + '...' || 'No token'
            });
            token = tokenData.token;
            appID = tokenData.appID;
          }

          console.log('Creating ZegoUIKitPrebuilt instance with token');
          // Create ZegoUIKitPrebuilt instance
          zp = ZegoUIKitPrebuilt.create(token);
          console.log('ZegoUIKitPrebuilt instance created:', zp);

          // Join room with configuration
          console.log('Joining room with configuration:', {
            container: !!containerRef.current,
            roomID,
            userID,
            userName
          });
          
          await zp.joinRoom({
            container: containerRef.current,
            sharedLinks: [],
            scenario: {
              mode: ZegoUIKitPrebuilt.OneONoneCall,
            },
            userID: String(userID),
            userName: userName,
            turnOnMicrophoneWhenJoining: true, // Enable microphone by default
            turnOnCameraWhenJoining: true, // Enable camera by default
            showMyCameraToggleButton: true,
            showMyMicrophoneToggleButton: true,
            showAudioVideoSettingsButton: true,
            showScreenSharingButton: false,
            showTextChat: false,
            showUserList: false,
            maxUsers: 2,
            layout: "Auto",
            showLayoutButton: false,
            onJoinRoom: () => {
              console.log('✅ User joined room successfully');
            },
            onLeaveRoom: () => {
              console.log('❌ User left room');
            },
            onUserJoin: (userList: any[]) => {
              console.log('👥 User joined:', userList);
              setParticipantCount(userList.length);
            },
            onUserLeave: (userList: any[]) => {
              console.log('👋 User left:', userList);
              setParticipantCount(userList.length);
            },
          });

          if (isMounted) {
            console.log('Successfully joined room, updating state');
            setIsConnected(true);
            setIsLoading(false);
            // No longer setting waiting state for users
          }

          // Log successful room join
          console.log('✅ Room joined successfully with built-in event handlers');

          // Add a timeout to check if connection is working
          setTimeout(() => {
            console.log('Connection timeout check - Current state:', {
              isConnected,
              isLoading,
              isWaitingForHelper,
              participantCount,
              error
            });
            
            // Check if the video call is actually working
            if (zp && zp.hasJoinedRoom) {
              console.log('✅ Video call is working! User has joined the room successfully.');
              console.log('Room state:', {
                hasJoinedRoom: zp.hasJoinedRoom,
                express: zp.express,
                root: zp.root
              });
            } else {
              console.log('❌ Video call may not be working properly.');
            }
          }, 5000);

        } catch (err) {
          console.error('Error starting call:', err);
          console.error('Error details:', {
            message: err instanceof Error ? err.message : 'Unknown error',
            stack: err instanceof Error ? err.stack : undefined,
            userID,
            roomID,
            userName,
            userRole
          });
          const errorMessage = err instanceof Error ? err.message : 'Failed to start call';
          if (isMounted) {
            setError(errorMessage);
            setIsLoading(false);
            onError?.(errorMessage);
          }
        }
      };

      startCall();
    }, 100); // Wait 100ms for container to be ready

    // Cleanup function
    return () => {
      clearTimeout(timer);
      isMounted = false;
      if (zp) {
        zp.destroy();
      }
    };
  }, [isClient, roomID, userID, userName, onCallEnd, onError]);

  const handleEndCall = () => {
    if (containerRef.current) {
      const zegoInstance = (containerRef.current as any).__zegoInstance;
      if (zegoInstance) {
        zegoInstance.leaveRoom();
      }
    }
    onCallEnd?.();
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold mb-4 text-red-400">Call Error</h2>
          <p className="text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isClient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-blue-900/20 border border-blue-500 rounded-lg p-6 max-w-md w-full">
          <div className="flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          </div>
          <h2 className="text-xl font-semibold mb-2 text-blue-400">Initializing</h2>
          <p className="text-blue-300 text-center">Loading video call interface...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="relative w-full h-screen bg-gray-900">
        {/* Video Container - Always render this for ref */}
        <div 
          ref={containerRef} 
          className="w-full h-full"
        />
        
        {/* Loading Overlay */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-blue-900/20 border border-blue-500 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-blue-400">Connecting to Call</h2>
            <p className="text-blue-300 text-center">Please wait while we connect you...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-64px)] bg-gray-900">
      {/* Video Container */}
      <div 
        ref={containerRef} 
        className="w-full h-full"
      />
      

      
      {/* Call Controls Overlay */}
      {isConnected && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4 bg-black/50 backdrop-blur-sm rounded-full px-6 py-3">
          <div className="text-white text-sm">
            Room: {roomID}
          </div>
          <div className="w-px h-6 bg-white/30"></div>
          <button
            onClick={handleEndCall}
            className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors"
            title="End Call"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 3l18 18" />
            </svg>
          </button>
        </div>
      )}

      {/* User Info */}
      <div className="absolute top-6 left-6 bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
        <div className="text-white text-sm">
          <div className="font-semibold">{userName}</div>
          <div className="text-gray-300 capitalize">{userRole}</div>
        </div>
      </div>
    </div>
  );
} 