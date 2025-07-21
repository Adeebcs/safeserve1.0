'use client';

import { UserSubscription } from './types';

interface SubscriptionHeaderProps {
  userSubscription: UserSubscription | null;
}

export default function SubscriptionHeader({ userSubscription }: SubscriptionHeaderProps) {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
        Choose Your Subscription Plan
      </h2>
      {userSubscription && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg">
          <p className="text-lg text-green-800">
            You are currently subscribed to <span className="font-semibold">{userSubscription.name}</span>
          </p>
          <p className="text-sm text-green-600">
            Valid until {new Date(userSubscription.valid_until).toLocaleDateString()}
          </p>
          <p className="text-sm text-green-600 mt-2">
            💡 You can change your subscription plan anytime. Your current subscription will be replaced with the new plan.
          </p>
        </div>
      )}
      <p className="mt-4 text-lg text-gray-600">
        Get exclusive benefits and discounts with our subscription plans
      </p>
    </div>
  );
} 