'use client';

import { format } from 'date-fns';
import { Order } from './types';

interface OrderCardProps {
  order: Order;
  onOrderClick: (order: Order) => void;
  onStatusUpdate: (orderId: string, newStatus: Order['status']) => void;
  getStatusColor: (status: Order['status']) => string;
}

export default function OrderCard({
  order,
  onOrderClick,
  onStatusUpdate,
  getStatusColor
}: OrderCardProps) {
  return (
    <li className="cursor-pointer hover:bg-gray-50 transition-colors">
      <div className="px-4 py-4 sm:px-6" onClick={() => onOrderClick(order)}>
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
              {order.paymentStatus.toUpperCase()}
            </p>
          </div>
        </div>
        <div className="mt-2 sm:flex sm:justify-between">
          <div className="sm:flex">
            <p className="flex items-center text-sm text-gray-900">
              Customer: {order.customer.name}
            </p>
          </div>
          <div className="mt-2 flex items-center text-sm text-gray-900 sm:mt-0">
            <p>
              {format(new Date(order.createdAt), 'PPP')}
            </p>
          </div>
        </div>
        <div className="mt-2">
          <div className="text-sm text-gray-900">
            <p>Address: {order.address.street}, {order.address.city}, {order.address.state} - {order.address.pincode}</p>
          </div>
        </div>
        <div className="mt-2">
          <div className="text-sm text-gray-900">
            <p>Services:</p>
            <ul className="list-disc list-inside">
              {order.items.map((item, index) => (
                <li key={index}>
                  {item.service.name} - {item.quantity} {item.service.unit} (₹{item.price * item.quantity})
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-4">
          <select
            value={order.status}
            onChange={(e) => {
              e.stopPropagation();
              onStatusUpdate(order._id, e.target.value as Order['status']);
            }}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
    </li>
  );
} 