import Link from 'next/link';

export default function DealsDashboard() {
  return (
    <div className="max-w-4xl mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8 text-black">Deals Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/deals/offers" className="block p-6 bg-white rounded shadow hover:bg-indigo-50 border border-gray-200">
          <h2 className="text-xl font-semibold mb-2 text-black">Offer Management</h2>
          <p className="text-black">Create and manage service offers.</p>
        </Link>
        <Link href="/admin/deals/coupons" className="block p-6 bg-white rounded shadow hover:bg-indigo-50 border border-gray-200">
          <h2 className="text-xl font-semibold mb-2 text-black">Coupon Management</h2>
          <p className="text-black">Create and manage discount coupons.</p>
        </Link>
        <Link href="/admin/deals/subscriptions" className="block p-6 bg-white rounded shadow hover:bg-indigo-50 border border-gray-200">
          <h2 className="text-xl font-semibold mb-2 text-black">Subscription Plans</h2>
          <p className="text-black">Create and manage subscription plans.</p>
        </Link>
      </div>
    </div>
  );
} 