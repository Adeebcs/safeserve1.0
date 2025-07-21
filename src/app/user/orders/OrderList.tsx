'use client';

import { Order } from './types';
import OrderCard from './OrderCard';

interface OrderListProps {
  orders: Order[];
  onCancelOrder: (orderId: string) => void;
}

export default function OrderList({ orders, onCancelOrder }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center text-gray-500">No orders found</div>
    );
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {orders.map((order) => (
          <OrderCard
            key={order._id}
            order={order}
            onCancelOrder={onCancelOrder}
          />
        ))}
      </ul>
    </div>
  );
} 