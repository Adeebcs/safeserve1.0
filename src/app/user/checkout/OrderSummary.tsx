'use client';

import { CartItem, Coupon, SubscriptionPlan } from './types';

interface OrderSummaryProps {
  cartItems: CartItem[];
  subscriptionPlan: SubscriptionPlan | null;
  appliedCoupon: Coupon | null;
  onPlaceOrder: () => void;
  placingOrder: boolean;
}

export default function OrderSummary({ cartItems, subscriptionPlan, appliedCoupon, onPlaceOrder, placingOrder }: OrderSummaryProps) {
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      let basePrice = (item.serviceId && typeof item.serviceId.actualPrice === 'number' && !isNaN(item.serviceId.actualPrice))
        ? item.serviceId.actualPrice
        : (item.serviceId && typeof item.serviceId.regularPrice === 'number' && !isNaN(item.serviceId.regularPrice))
          ? item.serviceId.regularPrice
          : 0;
      return total + basePrice * item.quantity;
    }, 0);
  };

  const calculateSubscriptionDiscount = () => {
    if (subscriptionPlan && !appliedCoupon) {
      const subtotal = calculateSubtotal();
      const discountPercent = subscriptionPlan.serviceDiscount;
      if (
        typeof subtotal === 'number' && !isNaN(subtotal) &&
        typeof discountPercent === 'number' && !isNaN(discountPercent)
      ) {
        return subtotal * (discountPercent / 100);
      }
      return 0;
    }
    return 0;
  };

  const calculateTotal = () => {
    let total = calculateSubtotal();
    let subscriptionDiscount = calculateSubscriptionDiscount();
    total -= subscriptionDiscount;
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        total = total * (1 - appliedCoupon.discountValue / 100);
      } else {
        total = Math.max(0, total - appliedCoupon.discountValue);
      }
    }
    return typeof total === 'number' && !isNaN(total) ? total : 0;
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-black mb-4">Order Summary</h2>
      <div className="space-y-4">
        <div className="flex justify-between">
          <span className="text-black">Subtotal</span>
          <span className="text-black">₹{typeof calculateSubtotal() === 'number' && !isNaN(calculateSubtotal()) ? calculateSubtotal().toFixed(2) : '0.00'}</span>
        </div>
        {subscriptionPlan && !appliedCoupon && (
          <div className="flex justify-between text-sm text-green-600">
            <p>Subscription Discount ({subscriptionPlan.name})</p>
            <p>
              -{typeof subscriptionPlan.serviceDiscount === 'number' && !isNaN(subscriptionPlan.serviceDiscount)
                ? subscriptionPlan.serviceDiscount
                : 0
              }% (₹
              {typeof calculateSubscriptionDiscount() === 'number' && !isNaN(calculateSubscriptionDiscount())
                ? calculateSubscriptionDiscount().toFixed(2)
                : '0.00'}
              )
            </p>
          </div>
        )}
        {appliedCoupon && (
          <div className="flex justify-between text-sm text-black mt-2">
            <p>Coupon Discount</p>
            <p>
              {appliedCoupon.discountType === 'percentage' 
                ? `${appliedCoupon.discountValue}% off` 
                : `-₹${appliedCoupon.discountValue}`}
            </p>
          </div>
        )}
        <div className="border-t pt-4">
          <div className="flex justify-between">
            <span className="text-lg font-medium text-black">Total</span>
            <span className="text-lg font-medium text-black">
              ₹{typeof calculateTotal() === 'number' && !isNaN(calculateTotal()) ? calculateTotal().toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
        <button
          onClick={onPlaceOrder}
          disabled={placingOrder}
          className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {placingOrder ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
} 