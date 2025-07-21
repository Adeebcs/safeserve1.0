'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import UserHeader from '@/components/UserHeader';
import { Order } from './types';
import SuccessHeader from './SuccessHeader';
import OrderInfo from './OrderInfo';
import OrderItems from './OrderItems';
import OrderSummary from './OrderSummary';
import ActionButtons from './ActionButtons';

export default function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const resolvedParams = use(params);

  useEffect(() => {
    fetchOrderDetails();
  }, [resolvedParams.id]);

  const fetchOrderDetails = async () => {
    try {
      const response = await fetch(`/api/orders/${resolvedParams.id}`);
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch order details');
      }
      const data = await response.json();
      if (data.success && data.order) {
        setOrder(data.order);
      } else {
        setError('Order not found');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">Loading order details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-red-600">{error || 'Order not found'}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow rounded-lg p-6">
            <SuccessHeader />
            <OrderInfo order={order} />
            <OrderItems order={order} />
            <OrderSummary order={order} />
            <ActionButtons />
          </div>
        </div>
      </div>
    </div>
  );
} 