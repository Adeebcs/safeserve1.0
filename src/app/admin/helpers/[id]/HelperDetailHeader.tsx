'use client';
import Link from 'next/link';

export default function HelperDetailHeader() {
  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Helper Details</h1>
            </div>
          </div>
          <div className="flex items-center">
            <Link href="/admin/helpers" className="text-indigo-600 hover:text-indigo-700 mr-4">
              Back to Helpers
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
} 