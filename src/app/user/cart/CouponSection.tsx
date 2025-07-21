'use client';

import { CartItem, Coupon } from './types';

interface CouponSectionProps {
  couponCode: string;
  appliedCoupon: Coupon | null;
  couponError: string | null;
  couponLoading: boolean;
  cartItems: CartItem[];
  onCouponCodeChange: (code: string) => void;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
}

export default function CouponSection({
  couponCode,
  appliedCoupon,
  couponError,
  couponLoading,
  cartItems,
  onCouponCodeChange,
  onApplyCoupon,
  onRemoveCoupon
}: CouponSectionProps) {
  return (
    <div className="mt-6">
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <label htmlFor="coupon" className="block text-sm font-medium text-black">
            Coupon Code
          </label>
          <div className="mt-1 flex rounded-md shadow-sm items-center gap-2">
            <input
              type="text"
              name="coupon"
              id="coupon"
              value={couponCode}
              onChange={(e) => onCouponCodeChange(e.target.value)}
              className="block w-1/5 px-3 py-2 rounded-md border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-black placeholder-black"
              placeholder="Enter coupon code"
              disabled={!!appliedCoupon}
            />
            {!appliedCoupon ? (
              <button
                type="button"
                onClick={onApplyCoupon}
                disabled={couponLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {couponLoading ? 'Applying...' : 'Apply'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onRemoveCoupon}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
              >
                Remove
              </button>
            )}
          </div>
          {couponError && (
            <p className="mt-1 text-sm text-red-600">{couponError}</p>
          )}
          {appliedCoupon && (
            <p className="mt-1 text-sm text-green-600">
              Coupon applied: {appliedCoupon.code} ({appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.discountValue}% off` : `₹${appliedCoupon.discountValue} off`})
            </p>
          )}
        </div>
      </div>
    </div>
  );
} 