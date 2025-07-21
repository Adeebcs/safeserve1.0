'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import Footer from '@/components/Footer';
import { userFetch } from '@/lib/userFetch';
import { CartItem, Coupon, SubscriptionPlan } from './types';
import CartList from './CartList';
import OrderSummary from './OrderSummary';
import CouponSection from './CouponSection';

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan | null>(null);

  useEffect(() => {
    fetchCartItems();
    fetchSubscriptionStatus();
    // Load applied coupon from localStorage if it exists
    const storedCoupon = localStorage.getItem('appliedCoupon');
    if (storedCoupon) {
      try {
        const coupon = JSON.parse(storedCoupon);
        setAppliedCoupon(coupon);
      } catch (error) {
        console.error('Error parsing stored coupon:', error);
        localStorage.removeItem('appliedCoupon');
      }
    }
  }, []);

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await userFetch('/api/user/subscriptions/status');
      const data = await response.json();
      if (data.success && data.subscription) {
        setSubscriptionPlan({
          ...data.subscription,
          serviceDiscount: Number(data.subscription.serviceDiscount)
        });
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    }
  };

  const fetchCartItems = async () => {
    try {
      const response = await userFetch('/api/cart');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch cart items');
      }
      const data = await response.json();
      setCartItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cart items');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      const response = await userFetch(`/api/cart/${itemId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (!response.ok) throw new Error('Failed to update quantity');
      
      setCartItems(items =>
        items.map(item =>
          item._id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (error) {
      console.error('Error updating quantity:', error);
      setError('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const response = await userFetch(`/api/cart/${itemId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to remove item');
      }

      setCartItems(cartItems.filter(item => item._id !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove item');
    }
  };

  const handleCheckout = () => {
    router.push('/user/checkout');
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    setCouponLoading(true);
    setCouponError(null);

    try {
      const response = await userFetch('/api/coupons/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: couponCode,
          items: cartItems.map(item => ({
            serviceId: item.serviceId._id,
            quantity: item.quantity
          }))
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify coupon');
      }

      setAppliedCoupon(data.coupon);
      // Save coupon to localStorage for checkout page
      localStorage.setItem('appliedCoupon', JSON.stringify(data.coupon));
      setCouponError(null);
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Failed to apply coupon');
      setAppliedCoupon(null);
      // Remove from localStorage if there was an error
      localStorage.removeItem('appliedCoupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError(null);
    // Remove from localStorage
    localStorage.removeItem('appliedCoupon');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-black mb-8">Shopping Cart</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {cartItems.length === 0 ? (
          <CartList
            cartItems={cartItems}
            onQuantityChange={handleQuantityChange}
            onRemoveItem={handleRemoveItem}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <CartList
                cartItems={cartItems}
                onQuantityChange={handleQuantityChange}
                onRemoveItem={handleRemoveItem}
              />
            </div>

            <div className="lg:col-span-1">
              <OrderSummary
                cartItems={cartItems}
                subscriptionPlan={subscriptionPlan}
                appliedCoupon={appliedCoupon}
                onCheckout={handleCheckout}
              />
            </div>
          </div>
        )}

        {/* Coupon Section */}
        <CouponSection
          couponCode={couponCode}
          appliedCoupon={appliedCoupon}
          couponError={couponError}
          couponLoading={couponLoading}
          cartItems={cartItems}
          onCouponCodeChange={setCouponCode}
          onApplyCoupon={handleApplyCoupon}
          onRemoveCoupon={handleRemoveCoupon}
        />
      </main>
      <Footer />
    </div>
  );
} 