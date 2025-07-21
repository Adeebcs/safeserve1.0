'use client';

import { Order } from './types';

interface OrderInfoProps {
  order: Order;
}

export default function OrderInfo({ order }: OrderInfoProps) {
  return (
    <div className="border-t border-gray-200 pt-6">
      <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-gray-500">Order Number</dt>
          <dd className="mt-1 text-sm text-gray-900">{order.orderNumber}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Order Date</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {new Date(order.createdAt).toLocaleDateString()}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Payment Method</dt>
          <dd className="mt-1 text-sm text-gray-900 capitalize">{order.paymentMethod}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Payment Status</dt>
          <dd className="mt-1 text-sm text-gray-900 capitalize">{order.paymentStatus}</dd>
        </div>
      </dl>
    </div>
  );
} 