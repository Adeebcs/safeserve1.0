'use client';

import { Order, SubscriptionPlan, Helper } from './types';

interface OrderItemsProps {
  order: Order;
  subscriptionPlan: SubscriptionPlan | null;
  replaceItem: any;
  availableHelpers: Helper[];
  onShowReplaceDropdown: (item: any, idx: number) => void;
  onReplaceHelper: (helperId: string) => void;
  onCancelReplace: () => void;
}

export default function OrderItems({
  order,
  subscriptionPlan,
  replaceItem,
  availableHelpers,
  onShowReplaceDropdown,
  onReplaceHelper,
  onCancelReplace
}: OrderItemsProps) {
  return (
    <div className="border-t border-gray-200 pt-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Order Items</h2>
      <div className="space-y-4">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                {item.serviceId.name}
              </h3>
              <p className="text-sm text-gray-500">
                Helper: {item.helperId.name}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Date: {new Date(item.date).toLocaleDateString()}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Time: {item.timeSlot === 'morning' ? 'Morning (6 AM - 12 PM)' : 'Afternoon (12 PM - 6 PM)'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                ₹{item.price * item.quantity}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {item.quantity} x ₹{item.price}
              </p>
            </div>
            {subscriptionPlan?.helper_replacement && (
              <button
                onClick={() => onShowReplaceDropdown(item, idx)}
                className="ml-2 px-2 py-1 bg-yellow-500 text-white rounded"
              >
                Replace
              </button>
            )}
            {replaceItem && replaceItem.idx === idx && (
              <div className="mt-2">
                <select onChange={e => onReplaceHelper(e.target.value)} defaultValue="">
                  <option value="" disabled>Select new helper</option>
                  {availableHelpers.map(helper => (
                    <option key={helper._id} value={helper._id}>{helper.name}</option>
                  ))}
                </select>
                <button onClick={onCancelReplace} className="ml-2 px-2 py-1 bg-gray-300 rounded">Cancel</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 