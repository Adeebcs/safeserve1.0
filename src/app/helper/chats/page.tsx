'use client';

import { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import SimpleChat from '@/components/SimpleChat';
import { MessageCircle, Search, Clock, User, Star, Bell, Phone } from 'lucide-react';
import HelperHeader from '@/components/HelperHeader';
import HelperFooter from '@/components/HelperFooter';
import IncomingCallNotification from '@/components/IncomingCallNotification';
import { userFetch } from '@/lib/userFetch';

interface ChatHistory {
  chatId: string;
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

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function HelperChatsPage() {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatHistory | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [error, setError] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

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

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get('/chats/history');
      if (response.data.success) {
        setChatHistory(response.data.chats);
      }
    } catch (error: any) {
      console.error('Error fetching chat history:', error);
      setError('Failed to fetch chat history');
    }
  };

  const openChat = (chat: ChatHistory) => {
    setSelectedChat(chat);
    setIsChatOpen(true);
  };

  const filteredChats = chatHistory.filter(chat =>
    chat.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.lastMessage.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle incoming call notifications
  const handleAcceptCall = async (notification: any) => {
    try {
      console.log('Accepting call for notification:', notification.id); // Debug log
      console.log('Full notification object:', JSON.stringify(notification, null, 2)); // Debug log
      const requestBody = {
        notificationId: notification.id,
        action: 'accepted'
      };
      console.log('Request body for accept:', JSON.stringify(requestBody, null, 2)); // Debug log
      const response = await userFetch('/api/videocall/notifications', {
        method: 'POST',
        body: JSON.stringify(requestBody)
      });

      console.log('Accept response status:', response.status); // Debug log
      
      if (response.ok) {
        const data = await response.json();
        console.log('Accept response data:', data); // Debug log
        setIncomingCall(null);
        // Navigate directly to the video call room
        window.location.href = `/helper/videocall/room/${notification.roomId}`;
      } else {
        const errorData = await response.json();
        console.error('Failed to accept call:', response.status, errorData); // Debug log
      }
    } catch (error) {
      console.error('Error accepting call:', error);
    }
  };

  const handleDeclineCall = async (notification: any) => {
    try {
      console.log('Declining call for notification:', notification.id); // Debug log
      const response = await userFetch('/api/videocall/notifications', {
        method: 'POST',
        body: JSON.stringify({
          notificationId: notification.id,
          action: 'declined'
        })
      });

      console.log('Decline response status:', response.status); // Debug log

      if (response.ok) {
        const data = await response.json();
        console.log('Decline response data:', data); // Debug log
        setIncomingCall(null);
        console.log('Call declined:', notification);
      } else {
        const errorData = await response.json();
        console.error('Failed to decline call:', response.status, errorData); // Debug log
      }
    } catch (error) {
      console.error('Error declining call:', error);
    }
  };

  const handleCallTimeout = (notification: any) => {
    setIncomingCall(null);
    console.log('Call timed out:', notification);
  };

  // Poll for incoming call notifications
  useEffect(() => {
    if (!user) return;

    const checkNotifications = async () => {
      try {
        console.log('Checking for notifications...'); // Debug log
        const response = await userFetch('/api/videocall/notifications');
        console.log('Response status:', response.status); // Debug log
        
        if (response.ok) {
          const data = await response.json();
          console.log('Notifications check result:', data); // Debug log
          console.log('Raw notifications data:', JSON.stringify(data, null, 2)); // Debug log
          if (data.success && data.notifications.length > 0) {
            // Show the first pending notification
            console.log('Setting incoming call notification:', data.notifications[0]); // Debug log
            setIncomingCall(data.notifications[0]);
            // Also set all notifications for display
            setNotifications(data.notifications);
          } else {
            console.log('No notifications found or empty array'); // Debug log
            setNotifications([]);
          }
        } else {
          console.log('Response not ok:', response.status, response.statusText); // Debug log
          setNotifications([]);
        }
      } catch (error) {
        console.error('Error checking notifications:', error);
      }
    };

    // Check immediately when component mounts
    checkNotifications();

    // Then check every 5 seconds
    const interval = setInterval(checkNotifications, 5000);
    return () => clearInterval(interval);
  }, [user]);

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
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

  if (user.role !== 'helper') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">This page is only accessible to helpers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <HelperHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      
      {/* Incoming Call Notification */}
      {incomingCall && (
        <IncomingCallNotification
          notification={incomingCall}
          onAccept={handleAcceptCall}
          onDecline={handleDeclineCall}
          onTimeout={handleCallTimeout}
        />
      )}
      
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Chats</h1>
            <p className="text-gray-600 mt-1">Manage conversations with users</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Helper Dashboard</p>
            <p className="font-semibold text-gray-900">{user.name}</p>
          </div>
        </div>

        {/* Current Notifications Display */}
        <div className="mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              Current Notifications
            </h3>
            {notifications.length === 0 ? (
              <p className="text-blue-700 text-sm">No pending notifications</p>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div key={notification.id} className="bg-white rounded-lg p-3 border border-blue-100">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                          <Phone className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{notification.from.name}</p>
                          <p className="text-xs text-gray-500">{notification.from.email}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notification.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : notification.status === 'accepted'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notification.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p><strong>Room:</strong> {notification.roomId}</p>
                      <p><strong>Type:</strong> {notification.callType}</p>
                      <p><strong>Created:</strong> {new Date(notification.createdAt).toLocaleTimeString()}</p>
                      <p><strong>Expires:</strong> {new Date(notification.expiresAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
              placeholder="Search chats by user name or message content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Chat History */}
        <div className="grid gap-4">
          {filteredChats.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No chats yet</h3>
              <p className="text-gray-600 mb-4">
                When users start conversations with you, they will appear here.
              </p>
            </div>
          ) : (
            filteredChats.map((chat) => (
              <div
                key={chat.chatId}
                className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openChat(chat)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <User size={20} className="text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{chat.user.name}</h3>
                        <p className="text-sm text-gray-500">{chat.user.email}</p>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm line-clamp-2">{chat.lastMessage.text}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock size={14} />
                      <span>{new Date(chat.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      {chat.messageCount} messages
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Chat Statistics */}
        {chatHistory.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Chat Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{chatHistory.length}</div>
                <div className="text-sm text-gray-600">Total Chats</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {chatHistory.reduce((total, chat) => total + chat.messageCount, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Messages</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {chatHistory.filter(chat => 
                    new Date(chat.updatedAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                  ).length}
                </div>
                <div className="text-sm text-gray-600">Active Today</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Component */}
      {selectedChat && (
        <>
          <SimpleChat
            chatId={selectedChat.chatId}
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
    </div>
  );
} 