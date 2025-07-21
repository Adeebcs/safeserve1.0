"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Coupon {
  _id: string;
  code: string;
  name: string;
  category_ids: { _id: string; name: string }[];
  service_ids: { _id: string; name: string }[];
  subscription_id: { _id: string; name: string; price: number } | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  usage_limit: number;
  used_count: number;
  status: boolean;
  valid_from: string;
  valid_until: string;
}

export default function CouponDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/coupons/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setCoupon(data.coupon);
        else setError('Coupon not found');
      })
      .catch(() => setError('Failed to fetch coupon'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) router.push('/admin/deals/coupons');
      else setError('Failed to delete coupon');
    } catch {
      setError('Failed to delete coupon');
    }
  };

  if (loading) return <div className="max-w-xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-xl mx-auto py-10 text-red-600">{error}</div>;
  if (!coupon) return null;

  return (
    <div className="max-w-4xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Coupon Details</h1>
        <div className="space-x-4">
          <button
            onClick={() => router.push(`/admin/deals/coupons/${coupon._id}/edit`)}
            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Code</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{coupon.code}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Name</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{coupon.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Discount Type</p>
                <p className="mt-1 text-base font-semibold text-gray-900 capitalize">{coupon.discount_type}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Discount Value</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{coupon.discount_value}{coupon.discount_type === 'percentage' ? '%' : ' ₹'}</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Subscription Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Subscription Plan</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  {coupon.subscription_id ? (
                    <span>
                      {coupon.subscription_id.name} - ₹{coupon.subscription_id.price}/month
                    </span>
                  ) : (
                    <span className="text-gray-500">Available to all users</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Usage Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Usage Limit</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{coupon.usage_limit}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Times Used</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{coupon.used_count}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Status</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm ${coupon.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {coupon.status ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Validity</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Valid From</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{formatDate(coupon.valid_from)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Valid Until</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{formatDate(coupon.valid_until)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 