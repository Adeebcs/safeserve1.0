'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function HeroSection() {
  return (
    <section className="relative bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
              Welcome to Your <br />
              <span className="text-indigo-600">Helper Home Page</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Manage your services, view bookings, and grow your business with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/helper/profile"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Manage Profile
              </Link>
              <Link
                href="/helper/jobs"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200"
              >
                View Bookings
              </Link>
            </div>
          </div>
          <div className="relative h-[400px] lg:h-[500px]">
            <Image
              src="/images/landing/hero-image.jpg"
              alt="Helper Services"
              fill
              className="object-cover rounded-lg shadow-xl"
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={(e) => {
                console.error('Error loading image:', e);
                const target = e.target as HTMLImageElement;
                target.src = 'https://via.placeholder.com/800x600?text=Helper+Services';
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
} 