'use client';

import { Order, SubscriptionPlan } from './types';

interface OrderHeaderProps {
  order: Order;
  subscriptionPlan: SubscriptionPlan | null;
  onCancelOrder: () => void;
  onStartChat: (helperId: string) => void;
  onRetryPayment?: () => void;
}

export default function OrderHeader({ order, subscriptionPlan, onCancelOrder, onStartChat, onRetryPayment }: OrderHeaderProps) {
  const getStatusDisplay = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return { text: 'Pending', color: 'bg-yellow-100 text-yellow-800' };
      case 'confirmed':
        return { text: 'Confirmed', color: 'bg-blue-100 text-blue-800' };
      case 'in_progress':
        return { text: 'In Progress', color: 'bg-blue-100 text-blue-800' };
      case 'completed':
        return { text: 'Completed', color: 'bg-green-100 text-green-800' };
      case 'cancelled':
        return { text: 'Cancelled', color: 'bg-red-100 text-red-800' };
      default:
        return { text: status, color: 'bg-gray-100 text-gray-800' };
    }
  };

  return (
    <div className="flex justify-between items-start mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Order Details</h1>
        <p className="mt-1 text-sm text-gray-500">
          Order ID: {order._id}
        </p>
      </div>
      <div className="flex items-center space-x-4">
        {order.status && (
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusDisplay(order.status).color}`}>
            {getStatusDisplay(order.status).text}
          </span>
        )}
        {order.status === 'pending' && order.paymentStatus === 'failed' && onRetryPayment && (
          <button
            onClick={onRetryPayment}
            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Retry Payment
          </button>
        )}
        {order.status === 'pending' && order.paymentStatus !== 'failed' && (
          <button
            onClick={onCancelOrder}
            className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            Cancel Order
          </button>
        )}
        {subscriptionPlan?.chat_feature && subscriptionPlan?.video_call_feature && (
          <button
            onClick={() => onStartChat(order.items[0].helperId._id)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Chat
          </button>
        )}
      </div>
    </div>
  );
} 