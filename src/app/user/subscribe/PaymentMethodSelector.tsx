'use client';

import { PaymentMethod } from './types';

interface PaymentMethodSelectorProps {
  selectedPlan: string | null;
  userSubscription: { id: string } | null;
  paymentMethod: PaymentMethod;
  processing: boolean;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onSubscribe: () => void;
}

export default function PaymentMethodSelector({
  selectedPlan,
  userSubscription,
  paymentMethod,
  processing,
  onPaymentMethodChange,
  onSubscribe
}: PaymentMethodSelectorProps) {
  if (!selectedPlan || userSubscription?.id === selectedPlan) {
    return null;
  }

  return (
    <div className="mt-12 max-w-lg mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="paymentMethod"
              value="razorpay"
              checked={paymentMethod === 'razorpay'}
              onChange={(e) => onPaymentMethodChange(e.target.value as PaymentMethod)}
              className="h-4 w-4 text-indigo-600"
            />
            <span className="ml-3 text-gray-700">Pay with Razorpay</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="paymentMethod"
              value="wallet"
              checked={paymentMethod === 'wallet'}
              onChange={(e) => onPaymentMethodChange(e.target.value as PaymentMethod)}
              className="h-4 w-4 text-indigo-600"
            />
            <span className="ml-3 text-gray-700">Pay with Wallet</span>
          </label>
        </div>

        <button
          onClick={onSubscribe}
          disabled={processing}
          className="mt-6 w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {processing ? 'Processing...' : userSubscription ? 'Change Subscription' : 'Subscribe Now'}
        </button>
      </div>
    </div>
  );
} 