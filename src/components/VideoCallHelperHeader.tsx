'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function VideoCallHelperHeader() {
  const router = useRouter();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-3">
          {/* Left: SafeServe Logo */}
          <Link href="/helper/dashboard" className="text-xl font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
            SafeServe
          </Link>

          {/* Middle: Call Status */}
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">Video Call Active</span>
          </div>

          {/* Right: Navigation */}
          <div className="flex items-center space-x-3">
            <Link
              href="/helper/chats"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              Back to Chats
            </Link>
            <Link
              href="/helper/dashboard"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
} 