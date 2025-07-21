"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validation, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';

interface Option { _id: string; name: string; }

export default function AddSubscriptionPage() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [durationDays, setDurationDays] = useState(30);
  const [serviceDiscount, setServiceDiscount] = useState(0);
  const [helperReplacement, setHelperReplacement] = useState(false);
  const [refundOnCancel, setRefundOnCancel] = useState(0);
  const [exclusiveDeals, setExclusiveDeals] = useState(false);
  const [walletCashback, setWalletCashback] = useState(0);
  const [chatFeature, setChatFeature] = useState(false);
  const [videoCallFeature, setVideoCallFeature] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<Option[]>([]);
  const [users, setUsers] = useState<Option[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/admin/services').then(res => res.json()).then(data => setServices(data.services || []));
    fetch('/api/admin/users').then(res => res.json()).then(data => setUsers(data.users || []));
  }, []);

  const validateSubscriptionForm = () => {
    const rules = {
      name: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Name should not have leading or trailing spaces'
        }
      ],
      price: [
        validation.isRequired,
        validation.isNumber,
        validation.isPositiveNumber
      ],
      durationDays: [
        validation.isRequired,
        validation.isNumber,
        validation.isPositiveNumber
      ],
      // Add more fields as needed
    };
    const validationErrors = validateForm({ name, price: String(price), durationDays: String(durationDays) }, rules);
    if (validationErrors.length > 0) {
      const errorMsg = validationErrors[0].message;
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!validateSubscriptionForm()) {
      setLoading(false);
      return;
    }
    try {
      const payload = {
        name,
        price: Number(price),
        duration_days: Number(durationDays),
        service_discount: Number(serviceDiscount),
        helper_replacement: Boolean(helperReplacement),
        refund_on_cancel: Number(refundOnCancel),
        exclusive_deals: Boolean(exclusiveDeals),
        wallet_cashback: Number(walletCashback),
        chat_feature: Boolean(chatFeature),
        video_call_feature: Boolean(videoCallFeature)
      };
      console.log('SUBSCRIPTION PAYLOAD:', payload);
      const res = await fetch('/api/admin/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        router.push('/admin/deals/subscriptions');
      } else {
        setError(data.error || 'Failed to create subscription plan');
      }
    } catch {
      setError('Failed to create subscription plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6 text-black">Add Subscription</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow border border-gray-200 space-y-4">
        <div>
          <label className="block mb-1 font-bold text-black">Name</label>
          <input type="text" className="w-full border rounded px-3 py-2 text-black" value={name} onChange={e => setName(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Price</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={price} onChange={e => setPrice(Number(e.target.value))} required min={0} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Duration (days)</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={durationDays} onChange={e => setDurationDays(Number(e.target.value))} required min={1} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Service Discount (%)</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={serviceDiscount} onChange={e => setServiceDiscount(Number(e.target.value))} required min={0} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Helper Replacement</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={helperReplacement ? 'yes' : 'no'} onChange={e => setHelperReplacement(e.target.value === 'yes')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Refund on Cancel (%)</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={refundOnCancel} onChange={e => setRefundOnCancel(Number(e.target.value))} required min={0} max={100} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Exclusive Deals</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={exclusiveDeals ? 'yes' : 'no'} onChange={e => setExclusiveDeals(e.target.value === 'yes')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Wallet Cashback</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={walletCashback} onChange={e => setWalletCashback(Number(e.target.value))} required min={0} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Chat Feature</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={chatFeature ? 'yes' : 'no'} onChange={e => setChatFeature(e.target.value === 'yes')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Video Call Feature</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={videoCallFeature ? 'yes' : 'no'} onChange={e => setVideoCallFeature(e.target.value === 'yes')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        {error && <div className="text-red-600">{error}</div>}
        <div className="flex justify-end space-x-2">
          <button type="button" className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700" onClick={() => router.push('/admin/deals/subscriptions')}>Cancel</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={loading}>{loading ? 'Saving...' : 'Save Subscription'}</button>
        </div>
      </form>
    </div>
  );
} 