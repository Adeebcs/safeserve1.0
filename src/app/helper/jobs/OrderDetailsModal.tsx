'use client';

import { format } from 'date-fns';
import { Order } from './types';

interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  onStatusUpdate: (orderId: string, newStatus: Order['status']) => void;
  getStatusColor: (status: Order['status']) => string;
}

export default function OrderDetailsModal({
  order,
  onClose,
  onStatusUpdate,
  getStatusColor
}: OrderDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Order Details - #{order.orderNumber}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Order Status */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Order Status</h4>
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${getStatusColor(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
                <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full bg-green-100 text-green-800`}>
                  {order.paymentStatus.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Customer Information</h4>
              <div className="space-y-2">
                <p><span className="font-medium text-gray-900">Name:</span> <span className="text-gray-900">{order.customer.name}</span></p>
                <p><span className="font-medium text-gray-900">Email:</span> <span className="text-gray-900">{order.customer.email}</span></p>
                <p><span className="font-medium text-gray-900">Phone:</span> <span className="text-gray-900">{order.address.phoneNumber}</span></p>
              </div>
            </div>

            {/* Service Address */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Service Address</h4>
              <p className="text-gray-900">
                {order.address.street}, {order.address.city}, {order.address.state} - {order.address.pincode}
              </p>
            </div>

            {/* Order Items */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Services</h4>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="border-b border-gray-200 pb-2 last:border-b-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{item.service.name}</p>
                        <p className="text-sm text-gray-900">Quantity: {item.quantity} {item.service.unit}</p>
                      </div>
                      <p className="font-medium text-gray-900">₹{item.price * item.quantity}</p>
                    </div>
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">Total Amount:</span>
                    <span className="font-bold text-lg text-gray-900">₹{order.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Order Details</h4>
              <div className="space-y-2">
                <p><span className="font-medium text-gray-900">Order Date:</span> <span className="text-gray-900">{format(new Date(order.createdAt), 'PPP')}</span></p>
                <p><span className="font-medium text-gray-900">Payment Method:</span> <span className="text-gray-900">{order.paymentMethod.toUpperCase()}</span></p>
                <p><span className="font-medium text-gray-900">Order ID:</span> <span className="text-gray-900">{order._id}</span></p>
              </div>
            </div>

            {/* Status Update */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Update Order Status</h4>
              <select
                value={order.status}
                onChange={(e) => {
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

          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 