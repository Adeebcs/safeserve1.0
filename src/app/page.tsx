'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
              SafeServe <br />
                <span className="text-indigo-600">Your Home Services - One Click Away</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Book trusted professionals for all your home service needs. From cleaning to repairs, we've got you covered.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Get Started
                </Link>
                <Link
                  href="/login?role=helper"
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200"
                >
                  Join as Helper
                </Link>
              </div>
            </div>
            <div className="relative h-[400px] lg:h-[500px]">
              <Image
                src="/images/landing/hero-image.jpg"
                alt="Home Services"
                fill
                className="object-cover rounded-lg shadow-xl"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Us?</h2>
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

      {/* Services Section */}
      <section className="py-24 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Our Services</h2>
            <p className="mt-4 text-xl text-gray-600">Comprehensive home services for every need</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: 'House Cleaning',
                description: 'Professional cleaning services for your home',
                image: '/images/landing/cleaning-service.jpg'
              },
              {
                title: 'Plumbing',
                description: 'Expert plumbing solutions for all your needs',
                image: '/images/landing/plumbing-service.jpeg'
              },
              {
                title: 'Electrical',
                description: 'Safe and reliable electrical services',
                image: '/images/landing/electrical-service.jpeg'
              },
              {
                title: 'Painting',
                description: 'Transform your space with our painting services',
                image: '/images/landing/painting-service.jpeg'
              },
              {
                title: 'Carpentry',
                description: 'Custom carpentry and woodwork solutions',
                image: '/images/landing/carpentry-service.jpeg'
              },
              {
                title: 'Gardening',
                description: 'Professional gardening and landscaping services',
                image: '/images/landing/gardening-service.jpeg'
              }
            ].map((service, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="relative h-48">
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-indigo-600 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-8">Ready to Get Started?</h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of satisfied customers who trust us for their home service needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50"
            >
              Book a Service
            </Link>
            <Link
              href="/login?role=helper"
              className="inline-flex items-center justify-center px-6 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-indigo-700"
            >
              Become a Helper
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">About Us</h3>
              <p className="text-gray-400">
                Your trusted platform for all home service needs. Quality service, guaranteed.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/login" className="text-gray-400 hover:text-white">Login</Link></li>
                <li><Link href="/login?role=helper" className="text-gray-400 hover:text-white">Become a Helper</Link></li>
                <li><Link href="/about" className="text-gray-400 hover:text-white">About Us</Link></li>
                <li><Link href="/contact" className="text-gray-400 hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Services</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-gray-400 hover:text-white">House Cleaning</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Plumbing</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Electrical</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white">Painting</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Email: support@safeserve.com</li>
                <li>Phone: (555) 123-4567</li>
                <li>Address: 123 Service St, City, State</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} SafeServe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
