'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ChangePassword from './ChangePassword';
import { useUser } from '@/contexts/UserContext';
import axiosInstance from '@/lib/axios';

interface UserHeaderProps {
  showChangePassword: boolean;
  setShowChangePassword: (show: boolean) => void;
}

export default function UserHeader({ showChangePassword, setShowChangePassword }: UserHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { user, subscriptionStatus, loading, error } = useUser();
  const router = useRouter();

  // Handle errors from context
  if (error) {
    if (error === 'Account blocked') {
      router.push('/login?error=blocked');
    } else if (error === 'Unauthorized') {
      // Let Axios interceptor handle the refresh
    } else {
      router.push('/login');
    }
  }

  const handleLogout = async () => {
    try {
      await axiosInstance.post('/auth/logout');
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Left: SafeServe Logo */}
          <Link href="/user/dashboard" className="text-2xl font-bold text-indigo-600">
            SafeServe
          </Link>

          {/* Middle: Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              href="/user/dashboard" 
              className="relative px-4 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Home</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/contact-us" 
              className="relative px-4 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Contact Us</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/about-us" 
              className="relative px-4 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">About Us</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/subscribe" 
              className="relative px-4 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Subscribe</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
          </nav>

          {/* Right: Cart, Subscription Status, and User Dropdown */}
          <div className="flex items-center space-x-4">
            {subscriptionStatus && (
              <div className="hidden lg:block text-sm text-green-600">
                <span className="font-medium">{subscriptionStatus.name}</span>
                <span className="mx-1">•</span>
                <span>Valid until {new Date(subscriptionStatus.validUntil).toLocaleDateString()}</span>
              </div>
            )}
            
            {/* Cart Icon */}
            <Link href="/user/cart" className="relative p-2 text-gray-700 hover:text-indigo-600 transition-colors">
              <img src="/images/cart.png" alt="Cart" className="h-6 w-6" />
            </Link>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
              >
                <span>{user?.name || 'Loading...'}</span>
                <svg
                  className={`h-5 w-5 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                  <Link
                    href="/user/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/user/services"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Services
                  </Link>
                  <Link
                    href="/user/orders"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/user/wallet"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Wallet
                  </Link>
                  <button
                    onClick={() => {
                      setShowChangePassword(true);
                      setShowDropdown(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Change Password
                  </button>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden py-2 border-t border-gray-200">
          <nav className="flex justify-center space-x-4">
            <Link 
              href="/user/dashboard" 
              className="relative px-3 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 text-sm font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Home</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/contact-us" 
              className="relative px-3 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 text-sm font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Contact Us</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/about-us" 
              className="relative px-3 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 text-sm font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">About Us</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
            <Link 
              href="/user/subscribe" 
              className="relative px-3 py-2 text-gray-700 hover:text-indigo-600 transition-all duration-300 text-sm font-medium rounded-lg hover:bg-indigo-50 group"
            >
              <span className="relative z-10">Subscribe</span>
              <span className="absolute inset-0 bg-indigo-100 rounded-lg transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
} 