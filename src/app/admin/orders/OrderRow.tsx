'use client';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { Order } from './types';
import StatusBadge from './StatusBadge';

interface Props {
  order: Order;
  onStatusUpdate: (orderId: string, newStatus: Order['status']) => void;
}

export default function OrderRow({ order, onStatusUpdate }: Props) {
  const router = useRouter();

  const handleOrderClick = () => {
    router.push(`/admin/orders/${order._id}`);
  };

  return (
    <tr key={order._id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">
        <button
          onClick={handleOrderClick}
          className="text-indigo-600 hover:text-indigo-900 underline cursor-pointer"
        >
          {order.orderNumber}
        </button>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <div>{order.user?.name || 'N/A'}</div>
        <div className="text-xs">{order.user?.email || 'N/A'}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <div>{order.service?.name || 'N/A'}</div>
        <div className="text-xs">Per {order.service?.unit || 'N/A'}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        {order.quantity}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        ₹{order.totalAmount}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <StatusBadge status={order.status} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        {format(new Date(order.createdAt), 'MMM d, yyyy')}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <select
          value={order.status}
          onChange={e => onStatusUpdate(order._id, e.target.value as Order['status'])}
          className="border border-gray-300 rounded px-2 py-1 text-xs text-black"
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </td>
    </tr>
  );
} 