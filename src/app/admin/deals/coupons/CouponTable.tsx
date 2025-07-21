'use client';
import { Coupon } from './types';
import CouponRow from './CouponRow';

interface Props {
  coupons: Coupon[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function CouponTable({ coupons, onEdit, onDelete }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Code</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Discount</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {coupons.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-4 text-center text-black">
                No coupons found
              </td>
            </tr>
          ) : (
            coupons.map((coupon) => (
              <CouponRow
                key={coupon._id}
                coupon={coupon}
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