'use client';
import { Coupon } from './types';
import StatusBadge from './StatusBadge';

interface Props {
  coupon: Coupon;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function CouponRow({ coupon, onEdit, onDelete }: Props) {
  return (
    <tr key={coupon._id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">{coupon.code}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{coupon.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `₹${coupon.discount_value}`}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <StatusBadge isActive={!coupon.is_deleted} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <button
          onClick={() => onEdit(coupon._id)}
          className="text-blue-600 hover:text-blue-900 mr-4"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(coupon._id)}
          className="text-red-600 hover:text-red-900"
        >
          Delete
        </button>
      </td>
    </tr>
  );
} 