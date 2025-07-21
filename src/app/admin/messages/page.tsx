'use client';

import { useState } from 'react';
import axios from '@/lib/axios';
import { ContactMessage } from './types';
import { useAdminData } from '@/hooks/useAdminData';
import SearchBar from '@/components/admin/SearchBar';
import Pagination from '@/components/admin/Pagination';
import { EyeIcon, ChatBubbleLeftIcon, ExclamationTriangleIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';

export default function AdminMessagesPage() {
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Use the reusable hook for data fetching
  const { data: messages, loading, error, pagination, refetch } = useAdminData<ContactMessage>({
    apiEndpoint: '/admin/messages',
    defaultLimit: 10
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'enquiry':
        return <QuestionMarkCircleIcon className="w-4 h-4" />;
      case 'feedback':
        return <ChatBubbleLeftIcon className="w-4 h-4" />;
      case 'complaint':
        return <ExclamationTriangleIcon className="w-4 h-4" />;
      default:
        return <ChatBubbleLeftIcon className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'enquiry':
        return 'bg-blue-100 text-blue-800';
      case 'feedback':
        return 'bg-green-100 text-green-800';
      case 'complaint':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'posted':
        return 'bg-yellow-100 text-yellow-800';
      case 'read':
        return 'bg-blue-100 text-blue-800';
      case 'responded':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewMessage = (message: ContactMessage) => {
    setSelectedMessage(message);
    setShowMessageModal(true);
  };

  const handleMarkAsRead = async (messageId: string) => {
    try {
      const response = await axios.patch(`/admin/messages/${messageId}`, {
        status: 'read'
      });
      if (response.data.success) {
        setSuccessMessage('Message marked as read');
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error: any) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleStatusUpdate = async (messageId: string, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      const response = await axios.patch(`/admin/messages/${messageId}`, {
        status: newStatus
      });
      if (response.data.success) {
        setSuccessMessage(`Message status updated to ${newStatus}`);
        refetch();
        setTimeout(() => setSuccessMessage(''), 3000);
        // Update the selected message in modal
        if (selectedMessage && selectedMessage._id === messageId) {
          setSelectedMessage({ ...selectedMessage, status: newStatus as any });
        }
      }
    } catch (error: any) {
      console.error('Error updating message status:', error);
      setSuccessMessage('Failed to update message status');
      setTimeout(() => setSuccessMessage(''), 3000);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
        <div className="text-sm text-gray-500">
          Total: {pagination.total} messages
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
          {successMessage}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <SearchBar placeholder="Search messages..." />
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
        >
          <option value="all">All Types</option>
          <option value="enquiry">Enquiry</option>
          <option value="feedback">Feedback</option>
          <option value="complaint">Complaint</option>
        </select>
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
        >
          <option value="all">All Status</option>
          <option value="posted">Posted</option>
          <option value="read">Read</option>
          <option value="responded">Responded</option>
        </select>
      </div>

      {/* Messages Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                From
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Subject
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {messages.map((message) => (
              <tr key={message._id} className={message.status === 'posted' ? 'bg-yellow-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{message.name}</div>
                  <div className="text-sm text-gray-500">{message.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 truncate max-w-xs">
                    {message.subject}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 truncate max-w-xs">
                    {message.message}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(message.type)}`}>
                    {getTypeIcon(message.type)}
                    <span className="ml-1">{message.type}</span>
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(message.status)}`}>
                    {message.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {new Date(message.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewMessage(message)}
                      className="text-indigo-600 hover:text-indigo-900"
                      title="View Message"
                    >
                      <EyeIcon className="w-4 h-4" />
                    </button>
                    {message.status === 'posted' && (
                      <button
                        onClick={() => handleMarkAsRead(message._id)}
                        className="text-green-600 hover:text-green-900"
                        title="Mark as Read"
                      >
                        ✓
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-6">
        <Pagination pagination={pagination} />
      </div>

      {/* Message Modal */}
      {showMessageModal && selectedMessage && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Message Details</h3>
              <button
                onClick={() => setShowMessageModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">From:</label>
                <p className="text-sm text-gray-900">{selectedMessage.name} ({selectedMessage.email})</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Subject:</label>
                <p className="text-sm text-gray-900">{selectedMessage.subject}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type:</label>
                <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(selectedMessage.type)}`}>
                  {getTypeIcon(selectedMessage.type)}
                  <span className="ml-1">{selectedMessage.type}</span>
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Message:</label>
                <p className="text-sm text-gray-900 whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date:</label>
                <p className="text-sm text-gray-900">{new Date(selectedMessage.createdAt).toLocaleString()}</p>
              </div>
              
              {/* Status Update Section */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Update Status:</label>
                <div className="flex items-center space-x-3">
                  <select
                    defaultValue={selectedMessage.status}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                    onChange={(e) => {
                      const newStatus = e.target.value;
                      handleStatusUpdate(selectedMessage._id, newStatus);
                    }}
                    disabled={updatingStatus}
                  >
                    <option value="posted">Posted</option>
                    <option value="read">Read</option>
                    <option value="responded">Responded</option>
                  </select>
                  {updatingStatus && (
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-indigo-500"></div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Current status: <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedMessage.status)}`}>
                    {selectedMessage.status}
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowMessageModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 