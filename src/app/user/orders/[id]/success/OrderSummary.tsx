'use client';

import { Order } from './types';

interface OrderSummaryProps {
  order: Order;
}

export default function OrderSummary({ order }: OrderSummaryProps) {
  return (
    <>
      <div className="mt-8 border-t border-gray-200 pt-6">
        <h3 className="text-lg font-medium text-gray-900">Delivery Address</h3>
        <div className="mt-4 text-sm text-gray-500">
          <p>{order.address.street}</p>
          <p>{order.address.city}, {order.address.state}</p>
          <p>{order.address.pincode}</p>
        </div>
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        <div className="flex justify-between text-base font-medium text-gray-900">
          <p>Total Amount</p>
          <p>₹{order.totalAmount}</p>
        </div>
      </div>
    </>
  );
} 