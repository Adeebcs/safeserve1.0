'use client';
import { SubscriptionPlan } from './types';
import SubscriptionRow from './SubscriptionRow';

interface Props {
  subscriptions: SubscriptionPlan[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function SubscriptionTable({ subscriptions, onEdit, onDelete }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Price</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Duration</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {subscriptions.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-4 text-center text-black">
                No subscriptions found
              </td>
            </tr>
          ) : (
            subscriptions.map((subscription) => (
              <SubscriptionRow
                key={subscription._id}
                subscription={subscription}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
} 