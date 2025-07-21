'use client';
import { useRouter } from 'next/navigation';

export default function CouponHeader() {
  const router = useRouter();
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-bold text-black">Coupon Management</h1>
      <button
        onClick={() => router.push('/admin/deals/coupons/new')}
        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
      >
        Add New Coupon
      </button>
    </div>
  );
} 