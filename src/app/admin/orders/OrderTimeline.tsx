'use client';
import { Order } from './types';
import { format } from 'date-fns';

interface Props {
  order: Order;
}

export default function OrderTimeline({ order }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center">
        <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
        <div>
          <p className="text-sm text-black">Order Created</p>
          <p className="text-xs text-gray-600">{format(new Date(order.createdAt), 'PPP p')}</p>
        </div>
      </div>
      {order.status !== 'pending' && (
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
          <div>
            <p className="text-sm text-black">Order {order.status}</p>
            <p className="text-xs text-gray-600">Status updated</p>
          </div>
        </div>
      )}
    </div>
  );
} 