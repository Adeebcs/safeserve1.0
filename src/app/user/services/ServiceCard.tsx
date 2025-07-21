'use client';

import { useRouter } from 'next/navigation';
import { Service } from './types';

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const router = useRouter();

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-4">
        <h3 className="text-lg font-medium text-black">{service.name}</h3>
        <p className="mt-1 text-sm text-black">{service.description}</p>
        <p className="mt-2 text-sm text-black">
          Category: {service.categoryId?.name || 'Uncategorized'}
        </p>
        <div className="mt-2">
          {service.actualPrice ? (
            <div>
              <span className="text-lg font-semibold text-indigo-600">
                ₹{service.actualPrice.toFixed(2)}
              </span>
              <span className="ml-2 text-sm text-black line-through">
                ₹{service.regularPrice.toFixed(2)}
              </span>
              <span className="ml-2 text-sm text-green-600">
                ({Math.round((1 - service.actualPrice / service.regularPrice) * 100)}% off)
              </span>
            </div>
          ) : (
            <p className="text-lg font-semibold text-indigo-600">
              ₹{service.regularPrice.toFixed(2)}
            </p>
          )}
          <span className="text-sm text-black">per {service.unit}</span>
        </div>
        <button
          onClick={() => router.push(`/user/services/${service._id}`)}
          className="mt-4 w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          View Details
        </button>
      </div>
    </div>
  );
} 