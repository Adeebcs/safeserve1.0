'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import axios from '@/lib/axios';
import { Order } from '../types';
import StatusBadge from '../StatusBadge';
import LoadingSpinner from '../LoadingSpinner';
import ErrorDisplay from '../ErrorDisplay';

export default function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/admin/orders/${id}`);
      
      if (response.data.success) {
        setOrder(response.data.order);
      } else {
        setError('Failed to fetch order details');
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (err.response?.status === 404) {
        setError('Order not found');
      } else {
        setError(err.message || 'Failed to fetch order details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: Order['status']) => {
    if (!order) return;
    
    try {
      setUpdating(true);
      const response = await axios.patch(`/admin/orders/${id}`, {
        status: newStatus
      });
      
      if (response.data.success) {
        setOrder({ ...order, status: newStatus });
      } else {
        throw new Error('Failed to update order status');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={error} />;
  }

  if (!order) {
    return <ErrorDisplay error="Order not found" />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <button
            onClick={() => router.push('/admin/orders')}
            className="text-indigo-600 hover:text-indigo-900 mb-2 flex items-center"
          >
            ← Back to Orders
          </button>
          <h1 className="text-2xl font-bold text-black">Order Details</h1>
        </div>
        <div className="flex items-center space-x-4">
          <StatusBadge status={order.status} />
          <select
            value={order.status}
            onChange={e => handleStatusUpdate(e.target.value as Order['status'])}
            disabled={updating}
            className="border border-gray-300 rounded px-3 py-2 text-sm text-black disabled:opacity-50"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-black mb-4">Order Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-600">Order Number</dt>
              <dd className="text-sm text-black">{order.orderNumber}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Order Date</dt>
              <dd className="text-sm text-black">{format(new Date(order.createdAt), 'PPP')}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Status</dt>
              <dd className="text-sm text-black">
                <StatusBadge status={order.status} />
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Total Amount</dt>
              <dd className="text-lg font-semibold text-black">₹{order.totalAmount}</dd>
            </div>
          </dl>
        </div>

        {/* Customer Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-black mb-4">Customer Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-600">Name</dt>
              <dd className="text-sm text-black">{order.user?.name || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Email</dt>
              <dd className="text-sm text-black">{order.user?.email || 'N/A'}</dd>
            </div>
          </dl>
        </div>

        {/* Helper Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-black mb-4">Assigned Helper</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-600">Name</dt>
              <dd className="text-sm text-black">{order.helper?.name || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Email</dt>
              <dd className="text-sm text-black">{order.helper?.email || 'N/A'}</dd>
            </div>
          </dl>
        </div>

        {/* Service Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-black mb-4">Service Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-600">Service Name</dt>
              <dd className="text-sm text-black">{order.service?.name || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Unit</dt>
              <dd className="text-sm text-black">{order.service?.unit || 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-600">Quantity</dt>
              <dd className="text-sm text-black">{order.quantity}</dd>
            </div>
          </dl>
        </div>

        {/* Order Timeline */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-black mb-4">Order Timeline</h2>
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
        </div>
      </div>
    </div>
  );
} 