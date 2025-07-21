'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface CallNotification {
  id: string;
  type: string;
  from: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  to: {
    id: string;
    name: string;
    email: string;
  };
  roomId: string;
  callType: string;
  status: string;
  createdAt: string;
  expiresAt: string;
}

interface IncomingCallNotificationProps {
  notification: CallNotification;
  onAccept: (notification: CallNotification) => void;
  onDecline: (notification: CallNotification) => void;
  onTimeout: (notification: CallNotification) => void;
}

export default function IncomingCallNotification({
  notification,
  onAccept,
  onDecline,
  onTimeout
}: IncomingCallNotificationProps) {
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds countdown
  const [isResponding, setIsResponding] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [notification]);

  // Separate useEffect for timeout handling
  useEffect(() => {
    if (timeLeft === 0) {
      onTimeout(notification);
    }
  }, [timeLeft, onTimeout, notification]);

  const handleAccept = async () => {
    setIsResponding(true);
    try {
      onAccept(notification);
    } catch (error) {
      console.error('Error accepting call:', error);
      setIsResponding(false);
    }
  };

  const handleDecline = async () => {
    setIsResponding(true);
    try {
      onDecline(notification);
    } catch (error) {
      console.error('Error declining call:', error);
      setIsResponding(false);
    }
  };

  return (
    <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-6 w-80 z-50 animate-slide-in">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 6h8a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Incoming Video Call</h3>
            <p className="text-sm text-gray-600">from {notification.from.name}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">{timeLeft}s</div>
        </div>
      </div>

      <div className="mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-700">
            <div><strong>Caller:</strong> {notification.from.name}</div>
            <div><strong>Type:</strong> Video Call</div>
            <div><strong>Room:</strong> {notification.roomId}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleAccept}
          disabled={isResponding}
          className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white py-2 px-4 rounded-lg font-medium transition-colors"
        >
          {isResponding ? 'Accepting...' : 'Accept'}
        </button>
        <button
          onClick={handleDecline}
          disabled={isResponding}
          className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white py-2 px-4 rounded-lg font-medium transition-colors"
        >
          {isResponding ? 'Declining...' : 'Decline'}
        </button>
      </div>

      <div className="mt-3 text-center">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div 
            className="bg-blue-500 h-1 rounded-full transition-all duration-1000"
            style={{ width: `${((30 - timeLeft) / 30) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
} 