'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

interface Helper {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  services?: string[];
  rating?: number;
}

interface VideoCallLauncherProps {
  userRole: 'user' | 'helper';
  chatId?: string;
  helperId?: string;
  helperName?: string;
  className?: string;
}

export default function VideoCallLauncher({ 
  userRole, 
  chatId, 
  helperId, 
  helperName,
  className = "" 
}: VideoCallLauncherProps) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [showHelperModal, setShowHelperModal] = useState(false);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch available helpers
  useEffect(() => {
    if (showHelperModal && helpers.length === 0) {
      fetchHelpers();
    }
  }, [showHelperModal]);

  const fetchHelpers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/helpers/available');
      if (response.ok) {
        const data = await response.json();
        setHelpers(data.helpers || []);
      }
    } catch (error) {
      console.error('Error fetching helpers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Determine button text based on props
  const getButtonText = () => {
    if (chatId) return 'Join Video Call';
    if (helperId) return helperName ? `Call ${helperName}` : 'Call Helper';
    return 'Start Video Call';
  };

  const startVideoCall = async (selectedHelperId?: string) => {
    try {
      setIsStarting(true);

      // Generate a unique room ID based on chat or participants
      let roomId: string;
      let targetHelperId: string | undefined;
      
      if (chatId) {
        // Use chat ID as room ID for existing chats
        roomId = `chat_${chatId}`;
      } else if (helperId || selectedHelperId) {
        // Generate room ID for new calls
        targetHelperId = helperId || selectedHelperId;
        const timestamp = Date.now();
        roomId = `call_${targetHelperId}_${timestamp}`;
      } else {
        // Generate a general room ID for standalone calls
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 8);
        roomId = `general_${userRole}_${timestamp}_${randomId}`;
      }

      // If this is a user calling a helper, send notification and join call immediately
      if (userRole === 'user' && targetHelperId) {
        const response = await fetch('/api/videocall/notify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            helperId: targetHelperId,
            roomId,
            callType: 'video'
          })
        });

        if (response.ok) {
          const result = await response.json();
          // User joins the call immediately - no waiting page
          router.push(`/user/videocall/room/${roomId}`);
          return;
        } else {
          throw new Error('Failed to send call notification');
        }
      }

      // For helpers or direct calls, navigate to the video call page
      const basePath = userRole === 'user' ? '/user/videocall/room' : '/helper/videocall/room';
      router.push(`${basePath}/${roomId}`);

    } catch (error) {
      console.error('Error starting video call:', error);
      alert('Failed to start video call. Please try again.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleButtonClick = () => {
    if (chatId || helperId) {
      // If we have a specific chat or helper, start the call directly
      startVideoCall();
    } else {
      // Show helper selection modal
      setShowHelperModal(true);
    }
  };

  const handleHelperSelect = (helper: Helper) => {
    setShowHelperModal(false);
    startVideoCall(helper._id);
  };

  const filteredHelpers = helpers.filter(helper =>
    helper.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    helper.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <button
        onClick={handleButtonClick}
        disabled={isStarting}
        className={`bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2 transition-colors ${className}`}
        title="Start Video Call"
      >
        {isStarting ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        ) : (
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 6h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" 
            />
          </svg>
        )}
        {isStarting ? 'Starting...' : getButtonText()}
      </button>

      {/* Helper Selection Modal */}
      {showHelperModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Select a Helper for Video Call</h2>
              <button
                onClick={() => setShowHelperModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            {/* Search Bar */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search helpers by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-2 text-gray-600">Loading helpers...</span>
              </div>
            ) : helpers.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No helpers available</p>
            ) : filteredHelpers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">No helpers found matching "{searchTerm}"</p>
                <button
                  onClick={() => setSearchTerm('')}
                  className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredHelpers.map((helper) => (
                  <div
                    key={helper._id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleHelperSelect(helper)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{helper.name}</h3>
                        <p className="text-gray-600 text-sm">{helper.email}</p>
                        {helper.phone && (
                          <p className="text-gray-500 text-sm">{helper.phone}</p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        {helper.rating && (
                          <div className="flex items-center gap-1 text-yellow-500">
                            <span className="text-sm">★</span>
                            <span className="text-sm font-medium">{helper.rating}</span>
                          </div>
                        )}
                        <div className="mt-2">
                          <button className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm">
                            Call
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
} 