'use client';

import { Order } from './types';

interface OrderItemsProps {
  order: Order;
}

export default function OrderItems({ order }: OrderItemsProps) {
  return (
    <div className="mt-8">
      <h3 className="text-lg font-medium text-gray-900">Order Details</h3>
      <div className="mt-4 space-y-4">
        {order.items.map((item, index) => (
          <div key={index} className="flex justify-between items-start border-b border-gray-200 pb-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900">{item.serviceId.name}</h4>
              <p className="mt-1 text-sm text-gray-500">Helper: {item.helperId.name}</p>
              <p className="mt-1 text-sm text-gray-500">
                Date: {new Date(item.date).toLocaleDateString()}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Time: {item.timeSlot === 'morning' ? 'Morning (6 AM - 12 PM)' : 'Afternoon (12 PM - 6 PM)'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">₹{item.price * item.quantity}</p>
              <p className="mt-1 text-sm text-gray-500">{item.quantity} x ₹{item.price}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 