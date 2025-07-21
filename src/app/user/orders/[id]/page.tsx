'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { userFetch, userFetchJson } from '@/lib/userFetch';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import { Order, SubscriptionPlan, Helper } from './types';
import OrderHeader from './OrderHeader';
import OrderItems from './OrderItems';
import OrderSummary from './OrderSummary';
import { replaceAlert, showError, showSuccess } from '@/lib/utils/toastUtils';

export default function OrderDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan | null>(null);
  const [replaceItem, setReplaceItem] = useState<any>(null);
  const [availableHelpers, setAvailableHelpers] = useState<Helper[]>([]);

  useEffect(() => {
    fetchOrderDetails();
    fetchUserProfile();
  }, [resolvedParams.id]);

  const fetchUserProfile = async () => {
    const res = await fetch('/api/user/profile', { credentials: 'include' });
    const data = await res.json();
    if (data.success && data.user) {
      setUser(data.user);
      if (data.user.subscription) {
        // Fetch subscription plan
        const planRes = await fetch(`/api/admin/subscriptions/${data.user.subscription}`);
        const planData = await planRes.json();
        if (planData.success && planData.subscription) {
          setSubscriptionPlan(planData.subscription);
        }
      }
    }
  };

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

  const handleCancelOrder = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      const response = await fetch(`/api/orders/${resolvedParams.id}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to cancel order');
      }

      // Refresh order details
      showSuccess('Order cancelled successfully!');
      fetchOrderDetails();
    } catch (err) {
      showError(err, 'Failed to cancel order');
    }
  };

  const handleShowReplaceDropdown = async (item: any, idx: number) => {
    setReplaceItem({ ...item, idx });
    // Always resolve serviceId to a string
    const serviceId = typeof item.serviceId === 'string' ? item.serviceId : item.serviceId?._id;
    console.log('Resolved serviceId for helper replacement:', serviceId, item.serviceId);
    if (!serviceId) {
      showError('Service ID is missing for this order item. Cannot fetch helpers.');
      return;
    }
    const res = await fetch(`/api/helpers/available?serviceId=${serviceId}&date=${item.date}&timeSlot=${item.timeSlot}`);
    const data = await res.json();
    if (data.success) {
      setAvailableHelpers(data.helpers.filter((h: any) => h._id !== item.helperId._id));
    }
  };

  const handleReplaceHelper = async (helperId: string) => {
    if (!replaceItem) return;
    const res = await fetch(`/api/orders/${order?._id}/replace-helper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemIdx: replaceItem.idx,
        newHelperId: helperId
      })
    });
    const data = await res.json();
    if (data.success) {
      showSuccess('Helper replaced successfully!');
      fetchOrderDetails();
      setReplaceItem(null);
      setAvailableHelpers([]);
    } else {
      showError(data.error || 'Failed to replace helper');
    }
  };

  const handleStartChat = async (helperId: string) => {
    try {
      const response = await fetch('/api/chats/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ helperId })
      });

      const data = await response.json();
      if (data.success && data.chat) {
        router.push(`/user/chats?chatId=${data.chat.chatId}`);
      } else {
        throw new Error(data.error || 'Failed to start chat');
      }
    } catch (error) {
      console.error('Error starting chat:', error);
      showError(error instanceof Error ? error.message : 'Failed to start chat');
    }
  };

  const handleRetryPayment = async () => {
    if (!order) return;
    
    try {
      // Redirect to checkout with order ID for retry
      router.push(`/user/checkout?retryOrderId=${order._id}`);
    } catch (error) {
      console.error('Error redirecting to retry payment:', error);
      showError('Failed to redirect to payment page');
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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-red-600">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">Order not found</div>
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
            <OrderHeader
              order={order}
              subscriptionPlan={subscriptionPlan}
              onCancelOrder={handleCancelOrder}
              onStartChat={handleStartChat}
              onRetryPayment={handleRetryPayment}
            />
            <OrderItems
              order={order}
              subscriptionPlan={subscriptionPlan}
              replaceItem={replaceItem}
              availableHelpers={availableHelpers}
              onShowReplaceDropdown={handleShowReplaceDropdown}
              onReplaceHelper={handleReplaceHelper}
              onCancelReplace={() => setReplaceItem(null)}
            />
            <OrderSummary order={order} />
          </div>
        </div>
      </div>
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
} 