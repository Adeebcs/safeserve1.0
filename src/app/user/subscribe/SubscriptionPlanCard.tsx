'use client';

import { SubscriptionPlan } from './types';

interface SubscriptionPlanCardProps {
  plan: SubscriptionPlan;
  selectedPlan: string | null;
  userSubscription: { id: string } | null;
  onSelectPlan: (planId: string) => void;
}

export default function SubscriptionPlanCard({ 
  plan, 
  selectedPlan, 
  userSubscription, 
  onSelectPlan 
}: SubscriptionPlanCardProps) {
  return (
    <div
      className={`relative rounded-lg border ${
        selectedPlan === plan._id
          ? 'border-indigo-600 ring-2 ring-indigo-600'
          : 'border-gray-200'
      } bg-white p-8 shadow-sm`}
    >
      <div className="flex flex-col h-full">
        <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
        <p className="mt-4 text-3xl font-bold text-gray-900">₹{plan.price}</p>
        <p className="mt-1 text-sm text-gray-500">per {plan.durationDays} days</p>

        <ul className="mt-6 space-y-4 flex-grow">
          <li className="flex items-start">
            <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="ml-3 text-gray-700">{plan.serviceDiscount}% service discount</span>
          </li>
          {plan.helperReplacement && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Helper replacement</span>
            </li>
          )}
          {plan.refundOnCancel > 0 && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">{plan.refundOnCancel}% refund on cancellation</span>
            </li>
          )}
          {plan.walletCashback > 0 && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">{plan.walletCashback}% wallet cashback</span>
            </li>
          )}
          {plan.exclusiveDeals && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Exclusive deals</span>
            </li>
          )}
          {plan.chatFeature && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Chat feature</span>
            </li>
          )}
          {plan.videoCallFeature && (
            <li className="flex items-start">
              <svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="ml-3 text-gray-700">Video call feature</span>
            </li>
          )}
        </ul>

        <button
          onClick={() => onSelectPlan(plan._id)}
          disabled={userSubscription?.id === plan._id}
          className={`mt-8 w-full rounded-md px-4 py-2 text-sm font-medium ${
            userSubscription?.id === plan._id
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : selectedPlan === plan._id
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
          }`}
        >
          {userSubscription?.id === plan._id ? 'Current Plan' : selectedPlan === plan._id ? 'Selected' : 'Select Plan'}
        </button>
      </div>
    </div>
  );
} 