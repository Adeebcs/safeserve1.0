"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function SubscriptionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/subscriptions/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setPlan(data.subscription);
        else setError('Subscription plan not found');
      })
      .catch(() => setError('Failed to fetch subscription plan'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this subscription plan?')) return;
    try {
      const res = await fetch(`/api/admin/subscriptions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) router.push('/admin/deals/subscriptions');
      else setError('Failed to delete subscription plan');
    } catch {
      setError('Failed to delete subscription plan');
    }
  };

  if (loading) return <div className="max-w-xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-xl mx-auto py-10 text-red-600">{error}</div>;
  if (!plan) return null;

  return (
    <div className="max-w-4xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Subscription Details</h1>
        <div className="space-x-4">
          <button
            onClick={() => router.push(`/admin/deals/subscriptions/${plan._id}/edit`)}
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
                <p className="text-sm font-medium text-gray-700">Name</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{plan.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Price</p>
                <p className="mt-1 text-base font-semibold text-gray-900">₹{plan.price}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Duration</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{plan.duration_days} days</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Features</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Service Discount</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{plan.service_discount}%</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Helper Replacement</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm ${plan.helper_replacement ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {plan.helper_replacement ? 'Yes' : 'No'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Refund on Cancel</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{plan.refund_on_cancel}%</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Exclusive Deals</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm ${plan.exclusive_deals ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {plan.exclusive_deals ? 'Yes' : 'No'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Wallet Cashback</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{plan.wallet_cashback}%</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Communication Features</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Chat Feature</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm ${plan.chat_feature ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {plan.chat_feature ? 'Enabled' : 'Disabled'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Video Call Feature</p>
                <p className="mt-1 text-base font-semibold text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-sm ${plan.video_call_feature ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {plan.video_call_feature ? 'Enabled' : 'Disabled'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 