'use client';

import Link from 'next/link';

export default function QuickActionsSection() {
  return (
    <section className="py-24 bg-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Quick Actions</h2>
          <p className="mt-4 text-xl text-gray-600">Manage your services and bookings</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Link href="/helper/profile" className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Update Profile</h3>
              <p className="text-gray-600">Manage your personal information and service offerings</p>
            </div>
          </Link>
          <Link href="/helper/jobs" className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">View Bookings</h3>
              <p className="text-gray-600">Check your upcoming and past service bookings</p>
            </div>
          </Link>
          <Link href="/helper/earnings" className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Track Earnings</h3>
              <p className="text-gray-600">Monitor your earnings and payment history</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
} 