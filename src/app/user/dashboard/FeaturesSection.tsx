'use client';

import Image from 'next/image';

export default function FeaturesSection() {
  return (
    <section className="bg-gray-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Your Benefits</h2>
          <p className="mt-4 text-xl text-gray-600">Experience the best in home services</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image
                src="/images/landing/trusted-icon.png"
                alt="Trusted Professionals"
                width={24}
                height={24}
              />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Trusted Professionals</h3>
            <p className="text-gray-600">All our helpers are verified and background-checked for your peace of mind.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image
                src="/images/landing/booking-icon.png"
                alt="Easy Booking"
                width={24}
                height={24}
              />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Easy Booking</h3>
            <p className="text-gray-600">Book services in minutes with our simple and intuitive platform.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Image
                src="/images/landing/support-icon.png"
                alt="24/7 Support"
                width={24}
                height={24}
              />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">24/7 Support</h3>
            <p className="text-gray-600">Our customer support team is always ready to help you.</p>
          </div>
        </div>
      </div>
    </section>
  );
} 