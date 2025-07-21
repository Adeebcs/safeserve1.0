'use client';
import { SubscriptionPlan } from './types';

interface Props {
  subscription: SubscriptionPlan;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function SubscriptionRow({ subscription, onEdit, onDelete }: Props) {
  return (
    <tr key={subscription._id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">{subscription.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">₹{subscription.price}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{(subscription.duration ?? subscription.duration_days) || 0} days</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <button
          onClick={() => onEdit(subscription._id)}
          className="text-blue-600 hover:text-blue-900 mr-4"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(subscription._id)}
          className="text-red-600 hover:text-red-900"
        >
          Delete
        </button>
      </td>
    </tr>
  );
} 