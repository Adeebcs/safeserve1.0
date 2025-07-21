"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Category {
  _id: string;
  name: string;
}

interface Service {
  _id: string;
  name: string;
}

interface Offer {
  _id: string;
  name: string;
  category_ids: Category[];
  service_ids: Service[];
  user_id: { _id: string; name: string } | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  valid_from: string;
  valid_until: string;
}

export default function OfferDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [offer, setOffer] = useState<Offer | null>(null);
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
    fetch(`/api/admin/offers/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setOffer(data.offer);
        else setError('Offer not found');
      })
      .catch(() => setError('Failed to fetch offer'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this offer?')) return;
    try {
      const res = await fetch(`/api/admin/offers/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) router.push('/admin/deals/offers');
      else setError('Failed to delete offer');
    } catch {
      setError('Failed to delete offer');
    }
  };

  if (loading) return <div className="max-w-xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-xl mx-auto py-10 text-red-600">{error}</div>;
  if (!offer) return null;

  return (
    <div className="max-w-4xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Offer Details</h1>
        <div className="space-x-4">
          <button
            onClick={() => router.push(`/admin/deals/offers/${offer._id}/edit`)}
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
                <p className="mt-1 text-base font-semibold text-gray-900">{offer.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Discount Type</p>
                <p className="mt-1 text-base font-semibold text-gray-900 capitalize">{offer.discount_type}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Discount Value</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{offer.discount_value}{offer.discount_type === 'percentage' ? '%' : ' ₹'}</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Categories</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {offer.category_ids && offer.category_ids.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {[
                    ...new Map(offer.category_ids.map(cat => [cat._id, cat])).values()
                  ].map(category => (
                    <span key={category._id} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                      {category.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-700 font-medium">No categories selected</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Services</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              {offer.service_ids && offer.service_ids.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {offer.service_ids.map((service) => (
                    <span key={service._id} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      {service.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-700 font-medium">No services selected</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Validity</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Valid From</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{formatDate(offer.valid_from)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Valid Until</p>
                <p className="mt-1 text-base font-semibold text-gray-900">{formatDate(offer.valid_until)}</p>
              </div>
            </div>
          </div>

          {offer.user_id && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Assigned User</h2>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-base font-semibold text-gray-900">{offer.user_id.name}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 