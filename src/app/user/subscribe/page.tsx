'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import UserHeader from '@/components/UserHeader';
import Footer from '@/components/Footer';
import { SubscriptionPlan, UserSubscription, PaymentMethod } from './types';
import SubscriptionHeader from './SubscriptionHeader';
import SubscriptionPlanCard from './SubscriptionPlanCard';
import PaymentMethodSelector from './PaymentMethodSelector';
import { userFetch, userFetchJson } from '@/lib/userFetch';

export default function SubscribePage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchPlans();
    fetchUserSubscription();
  }, []);

  const fetchUserSubscription = async () => {
    try {
      const data = await userFetchJson('/api/user/subscriptions/status');
      if (data.success && data.subscription) {
        setUserSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Failed to fetch subscription status:', error);
    }
  };

  const fetchPlans = async () => {
    try {
      const data = await userFetchJson('/api/subscriptions');
      if (data.success) {
        setPlans(data.plans);
      } else {
        setError('Failed to fetch subscription plans');
      }
    } catch (error) {
      setError('Failed to fetch subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) {
      setError('Please select a plan');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const data = await userFetchJson('/api/user/subscriptions/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          planId: selectedPlan,
          paymentMethod
        })
      });
      
      if (data.success) {
        if (paymentMethod === 'razorpay') {
          // 1. Load Razorpay script
          const isLoaded = await loadRazorpay();
          if (!isLoaded) {
            setError('Failed to load payment system');
            setProcessing(false);
            return;
          }

          // 2. Create payment (already done by your subscribe API, so use data.order)
          const order = data.order;

          // 3. Initialize Razorpay
          const options = {
            key: 'rzp_test_i9izUUefx8Qaog',
            amount: order.amount,
            currency: order.currency,
            name: 'SafeServe',
            description: 'Subscription Payment',
            order_id: order.id,
            handler: async function (response: any) {
              try {
                // 4. Verify payment and activate subscription
                const verifyData = await userFetchJson('/api/user/subscriptions/verify-payment', {
                  method: 'POST',
                  body: JSON.stringify({
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature,
                    planId: selectedPlan
                  })
                });
                if (verifyData.success) {
                  alert('Subscription activated successfully!');
                  router.push('/user/dashboard');
                } else {
                  setError(verifyData.error || 'Payment verification failed');
                }
              } catch (err) {
                setError('Payment verification failed');
              } finally {
                setProcessing(false);
              }
            },
            prefill: {
              name: 'User',
              email: 'user@example.com'
            },
            theme: {
              color: '#4F46E5'
            }
          };

          try {
            const razorpay = new (window as any).Razorpay(options);
            razorpay.open();
          } catch (err) {
            setError('Failed to initialize payment. Please try again.');
            setProcessing(false);
          }
          return;
        } else {
          // Handle wallet payment
          if (data.success) {
            alert('Subscription activated successfully!');
            router.push('/user/dashboard');
          } else {
            setError(data.error || (data.error?.toLowerCase().includes('wallet') ? 'Wallet payment failed. Please check your balance or try again.' : 'Failed to process subscription'));
          }
        }
      } else {
        setError(data.error || 'Failed to process subscription');
      }
    } catch (error) {
      setError('Failed to process subscription');
    } finally {
      setProcessing(false);
    }
  };

  // Add Razorpay loader
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  if (loading) return <div className="max-w-7xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-7xl mx-auto py-10 text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <SubscriptionHeader userSubscription={userSubscription} />

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <SubscriptionPlanCard
              key={plan._id}
              plan={plan}
              selectedPlan={selectedPlan}
              userSubscription={userSubscription}
              onSelectPlan={setSelectedPlan}
            />
          ))}
        </div>

        <PaymentMethodSelector
          selectedPlan={selectedPlan}
          userSubscription={userSubscription}
          paymentMethod={paymentMethod}
          processing={processing}
          onPaymentMethodChange={setPaymentMethod}
          onSubscribe={handleSubscribe}
        />
      </div>
      <Footer />
    </div>
  );
} 