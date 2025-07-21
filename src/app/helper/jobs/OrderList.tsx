'use client';

import OrderCard from './OrderCard';
import { Order } from './types';

interface OrderListProps {
  orders: Order[];
  onOrderClick: (order: Order) => void;
  onStatusUpdate: (orderId: string, newStatus: Order['status']) => void;
  getStatusColor: (status: Order['status']) => string;
}

export default function OrderList({
  orders,
  onOrderClick,
  onStatusUpdate,
  getStatusColor
}: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-8 text-center">
          <p className="text-gray-500 text-lg">No orders found</p>
          <p className="text-gray-400 text-sm mt-2">You don't have any orders yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            onOrderClick={onOrderClick}
            onStatusUpdate={onStatusUpdate}
            getStatusColor={getStatusColor}
          />
        ))}
      </ul>
    </div>
  );
} 