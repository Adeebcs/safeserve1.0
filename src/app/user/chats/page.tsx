'use client';

import { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import SimpleChat from '@/components/SimpleChat';
import { MessageCircle, Search, Plus, Clock, User } from 'lucide-react';
import UserHeader from '@/components/UserHeader';
import Footer from '@/components/Footer';
import VideoCallLauncher from '@/components/VideoCallLauncher';
import { userFetch } from '@/lib/userFetch';

interface ChatHistory {
  _id?: string;
  chatId?: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  helper: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    services?: string[];
    rating?: number;
  };
  lastMessage: {
    text: string;
    sender: string;
    time: string;
  };
  messageCount: number;
  updatedAt: string;
  createdAt: string;
}

interface Helper {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  services?: string[];
  rating?: number;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function UserChatsPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatHistory | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [showHelperSelection, setShowHelperSelection] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/auth/me');
        if (response.data.success) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      } finally {
        setUserLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Fetch chat history
  useEffect(() => {
    if (user) {
      fetchChatHistory();
    }
  }, [user]);

  // No longer need polling since user joins call immediately

  const fetchChatHistory = async () => {
    try {
      console.log('Fetching chat history...');
      const response = await axios.get('/chats/history');
      console.log('Chat history response:', response.data);
      
      if (response.data.success) {
        setChatHistory(response.data.chats);
        console.log('Chat history set:', response.data.chats);
      } else {
        console.error('Chat history response not successful:', response.data);
        setError('Failed to fetch chat history');
      }
    } catch (error: any) {
      console.error('Error fetching chat history:', error);
      if (error.response?.status === 403) {
        setError('Chat feature requires an active subscription');
      } else {
        setError('Failed to fetch chat history');
      }
    }
  };

  const fetchHelpers = async () => {
    try {
      const response = await axios.get('/helpers/available');
      if (response.data.success) {
        setHelpers(response.data.helpers);
      }
    } catch (error) {
      console.error('Error fetching helpers:', error);
    }
  };

  const createChatWithHelper = async (helperId: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/chats/create', { helperId });
      
      if (response.data.success) {
        const newChat = response.data.chat;
        setChatHistory(prev => [newChat, ...prev]);
        setSelectedChat(newChat);
        setIsChatOpen(true);
        setShowHelperSelection(false);
      } else {
        setError(response.data.error || 'Failed to create chat');
      }
    } catch (error: any) {
      console.error('Error creating chat:', error);
      setError(error.response?.data?.error || 'Failed to create chat');
    } finally {
      setLoading(false);
    }
  };

  const openChat = (chat: ChatHistory) => {
    setSelectedChat(chat);
    setIsChatOpen(true);
  };

  const filteredChats = chatHistory.filter(chat => {
    if (!searchTerm.trim()) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      chat.helper.name.toLowerCase().includes(searchLower) ||
      chat.helper.email.toLowerCase().includes(searchLower) ||
      chat.lastMessage.text.toLowerCase().includes(searchLower) ||
      chat.lastMessage.sender.toLowerCase().includes(searchLower)
    );
  });

  const filteredHelpers = helpers.filter(helper => {
    if (!searchTerm.trim()) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      helper.name.toLowerCase().includes(searchLower) ||
      helper.email.toLowerCase().includes(searchLower) ||
      helper.services?.some(service => service.toLowerCase().includes(searchLower)) ||
      false
    );
  });

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h1>
          <p className="text-gray-600">You need to be logged in to access chats.</p>
        </div>
      </div>
    );
  }

  if (error && error.includes('subscription')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Chat Feature Unavailable</h1>
          <p className="text-gray-600 mb-6">
            Chat feature requires an active subscription plan. Please upgrade your subscription to access chat functionality.
          </p>
          <a
            href="/user/subscribe"
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            View Subscription Plans
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Chats</h1>
          <button
            onClick={() => {
              setShowHelperSelection(true);
              fetchHelpers();
            }}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <Plus size={20} />
            New Chat
          </button>
        </div>

        {/* Video Call Button */}
        <div className="flex justify-end mb-4">
          <VideoCallLauncher 
            userRole="user"
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow flex items-center gap-2"
          />
        </div>



        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search chats or helpers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {searchTerm.trim() && (
            <div className="mt-2 text-sm text-gray-600">
              Found {filteredChats.length} chat{filteredChats.length !== 1 ? 's' : ''} 
              {showHelperSelection && ` and ${filteredHelpers.length} helper${filteredHelpers.length !== 1 ? 's' : ''}`}
            </div>
          )}
        </div>

        {/* Helper Selection Modal */}
        {showHelperSelection && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Select a Helper</h2>
                <button
                  onClick={() => setShowHelperSelection(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {/* Helper Search Bar */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search helpers by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {searchTerm.trim() && (
                  <div className="mt-2 text-sm text-gray-600">
                    Found {filteredHelpers.length} helper{filteredHelpers.length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              {helpers.length === 0 ? (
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
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{helper.name}</h3>
                          <p className="text-gray-600 text-sm">{helper.email}</p>
                        </div>
                        <div className="text-right ml-4">
                          {helper.rating && (
                            <div className="flex items-center gap-1 text-yellow-500">
                              <span>★</span>
                              <span className="text-sm">{helper.rating}</span>
                            </div>
                          )}
                          <div className="mt-2 flex gap-2">
                            <button
                              onClick={() => createChatWithHelper(helper._id)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                            >
                              Chat
                            </button>
                            <VideoCallLauncher
                              userRole="user"
                              helperId={helper._id}
                              helperName={helper.name}
                              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                            />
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

        {/* Chat History */}
        <div className="grid gap-4">
          
          {filteredChats.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              {searchTerm.trim() ? (
                <>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No chats found</h3>
                  <p className="text-gray-600 mb-4">Try adjusting your search terms or clear the search.</p>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No chats yet</h3>
                  <p className="text-gray-600 mb-4">Start a conversation with a helper to get help with your services.</p>
                  <button
                    onClick={() => {
                      setShowHelperSelection(true);
                      fetchHelpers();
                    }}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                  >
                    Start Your First Chat
                  </button>
                </>
              )}
            </div>
          ) : (
            filteredChats.map((chat, index) => (
              <div
                key={chat.chatId || `chat-${index}`}
                className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openChat(chat)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{chat.helper.name}</h3>
                        <p className="text-sm text-gray-500">{chat.helper.email}</p>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm line-clamp-2">{chat.lastMessage.text}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock size={14} />
                      <span>{new Date(chat.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {chat.messageCount} messages
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Component */}
      {selectedChat && (
        <>
          <SimpleChat
            chatId={selectedChat.chatId || selectedChat._id || 'unknown'}
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            currentUser={user ? {
              _id: user.id,
              email: user.email,
              name: user.name
            } : null}
          />
        </>
      )}
      <Footer />
    </div>
  );
} 