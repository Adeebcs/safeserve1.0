"use client";

import { useState } from "react";
import HelperHeader from '@/components/HelperHeader';
import ChangePassword from '@/components/ChangePassword';
import HelperFooter from '@/components/HelperFooter';
import Image from 'next/image';

export default function AboutUsPage() {
  const [showChangePassword, setShowChangePassword] = useState(false);
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <HelperHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col items-center justify-center py-12">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full flex flex-col items-center">
          <div className="w-32 h-32 mb-6 relative">
            <Image src="/images/landing/hero-image.jpg" alt="About SafeServe" fill className="object-cover rounded-full shadow" />
          </div>
          <h1 className="text-3xl font-bold text-indigo-700 mb-2">About SafeServe</h1>
          <p className="text-lg text-gray-700 text-center mb-6">
            SafeServe is your trusted platform for all home service needs. We connect you with verified professionals for cleaning, repairs, and more—making your life easier, safer, and more comfortable.
          </p>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Our Mission</h2>
              <p className="text-gray-600">
                To deliver quality home services with trust, transparency, and convenience. We believe every home deserves the best care, and every customer deserves peace of mind.
              </p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Why Choose Us?</h2>
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                <li>Verified & background-checked professionals</li>
                <li>Easy, fast, and secure booking</li>
                <li>24/7 customer support</li>
                <li>Transparent pricing, no hidden fees</li>
                <li>Wide range of home services</li>
              </ul>
            </div>
          </div>
          <div className="w-full bg-indigo-50 rounded-lg p-6 text-center">
            <h3 className="text-lg font-semibold text-indigo-700 mb-2">Our Promise</h3>
            <p className="text-gray-700">
              We are committed to your satisfaction. If you ever have a concern, our support team is here to help—anytime, anywhere.
            </p>
          </div>
        </div>
      </div>
      <HelperFooter />
    </div>
  );
} 