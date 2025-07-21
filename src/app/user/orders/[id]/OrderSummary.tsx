'use client';

import { Order } from './types';

interface OrderSummaryProps {
  order: Order;
}

export default function OrderSummary({ order }: OrderSummaryProps) {
  return (
    <>
      <div className="border-t border-gray-200 pt-6 mt-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Delivery Address</h2>
        <div className="text-sm text-gray-500">
          <p>{order.address.street}</p>
          <p>{order.address.city}, {order.address.state}</p>
          <p>Pincode: {order.address.pincode}</p>
          {order.address.phoneNumber && (
            <p>Phone: {order.address.phoneNumber}</p>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6 mt-6">
        <div className="flex justify-between text-base font-medium text-gray-900">
          <p>Total Amount</p>
          <p>₹{order.totalAmount}</p>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          <h2 className="text-lg font-semibold mb-4">Payment Information</h2>
          <div className="space-y-2">
            <p>Payment Method: {order.paymentMethod ? order.paymentMethod.toUpperCase() : 'N/A'}</p>
            <p>Payment Status: {order.paymentStatus ? order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1) : 'N/A'}</p>
            {order.paymentDetails?.paymentId && (
              <p>Payment ID: {order.paymentDetails.paymentId}</p>
            )}
            {order.paymentDetails?.razorpayOrderId && (
              <p>Razorpay Order ID: {order.paymentDetails.razorpayOrderId}</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6 mt-6">
        <p className="text-sm text-gray-500">
          Order placed on {new Date(order.createdAt).toLocaleString()}
        </p>
      </div>
    </>
  );
} 