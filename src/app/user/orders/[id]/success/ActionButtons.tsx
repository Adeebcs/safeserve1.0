'use client';

import Link from 'next/link';

export default function ActionButtons() {
  return (
    <div className="mt-8 flex justify-center space-x-4">
      <Link
        href="/user/dashboard"
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
      >
        Back to Dashboard
      </Link>
      <Link
        href="/user/orders"
        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
      >
        View All Orders
      </Link>
    </div>
  );
} 