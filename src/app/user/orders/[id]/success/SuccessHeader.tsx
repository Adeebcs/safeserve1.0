'use client';

export default function SuccessHeader() {
  return (
    <div className="text-center mb-8">
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="mt-4 text-2xl font-semibold text-gray-900">Order Confirmed!</h2>
      <p className="mt-2 text-gray-600">Thank you for your order. We'll keep you updated on the status.</p>
    </div>
  );
} 