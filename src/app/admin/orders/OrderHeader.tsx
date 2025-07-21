'use client';
import StatusBadge from './StatusBadge';
import StatusSelect from './StatusSelect';
import { Order } from './types';

interface Props {
  order: Order;
  updating: boolean;
  onStatusChange: (newStatus: Order['status']) => void;
  onBack: () => void;
}

export default function OrderHeader({ order, updating, onStatusChange, onBack }: Props) {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <button
          onClick={onBack}
          className="text-indigo-600 hover:text-indigo-900 mb-2 flex items-center"
        >
          ← Back to Orders
        </button>
        <h1 className="text-2xl font-bold text-black">Order Details</h1>
      </div>
      <div className="flex items-center space-x-4">
        <StatusBadge status={order.status} />
        <StatusSelect
          value={order.status}
          onChange={onStatusChange}
          disabled={updating}
        />
      </div>
    </div>
  );
} 