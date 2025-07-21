'use client';

import Link from 'next/link';

export default function HelperFooter() {
  return (
    <footer className="bg-blue-600 text-white w-full mt-8 pt-8 pb-5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center md:text-left">
            <h5 className="text-xl font-semibold mb-4">SafeServe</h5>
            <p className="mb-0">Your trusted service platform connecting users with skilled helpers for all their needs.</p>
          </div>

          <div className="text-center">
            <h5 className="text-xl font-semibold mb-4">Get In Touch</h5>
            <ul className="space-y-2">
              <li>Address: 123 Service Street, New York, USA</li>
              <li>Email: info@safeserve.com</li>
              <li>Phone: +012 345 67890</li>
            </ul>
          </div>

          <div className="text-center md:text-right">
            <h5 className="text-xl font-semibold mb-4">Quick Links</h5>
            <ul className="space-y-2">
              <li><Link href="/helper/dashboard" className="text-white hover:text-red-500 transition-colors duration-300">Dashboard</Link></li>
              <li><Link href="/helper/about-us" className="text-white hover:text-red-500 transition-colors duration-300">About Us</Link></li>
              <li><Link href="/helper/contact-us" className="text-white hover:text-red-500 transition-colors duration-300">Contact Us</Link></li>
              <li><Link href="/helper/contact-us" className="text-white hover:text-red-500 transition-colors duration-300">Feedback</Link></li>
            </ul>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="mb-0">&copy; 2024 SafeServe. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
} 