'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { Order } from './types';

interface OrderCardProps {
  order: Order;
  onCancelOrder: (orderId: string) => void;
}

export default function OrderCard({ order, onCancelOrder }: OrderCardProps) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <li>
      <Link href={`/user/orders/${order._id}`} className="block hover:bg-gray-50">
        <div className="px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <p className="text-sm font-medium text-indigo-600 truncate">
                Order #{order.orderNumber}
              </p>
              <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
            <div className="ml-2 flex-shrink-0 flex">
              <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                {(order.paymentMethod || 'N/A').toUpperCase()}
              </p>
            </div>
          </div>
          <div className="mt-2 sm:flex sm:justify-between">
            <div className="sm:flex">
              <p className="flex items-center text-sm text-gray-500">
                {order.service?.name || 'N/A'}
                {order.quantity > 1 && ` (${order.quantity} items)`}
              </p>
            </div>
            <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
              <p>
                {format(new Date(order.createdAt), 'PPP')}
              </p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Total: ₹{order.totalAmount}
            </div>
            {(order.status === 'pending' || order.status === 'confirmed') && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onCancelOrder(order._id);
                }}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
} 