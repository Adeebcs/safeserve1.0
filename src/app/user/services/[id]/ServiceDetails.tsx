'use client';

import { useRouter } from 'next/navigation';
import { ServiceDetail, Review } from '../types';

interface ServiceDetailsProps {
  service: ServiceDetail;
  reviews: Review[];
  serviceId: string;
}

export default function ServiceDetails({ service, reviews, serviceId }: ServiceDetailsProps) {
  const router = useRouter();

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-black">
              {service.name}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-black">
              {service.category}
            </p>
          </div>
          <button
            onClick={() => router.push(`/user/services/${serviceId}/review`)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Write a Review
          </button>
        </div>
      </div>
      <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
        <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-black">Description</dt>
            <dd className="mt-1 text-sm text-black">{service.description}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-black">Price</dt>
            <dd className="mt-1 text-sm text-black">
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
                  <span className="block text-sm text-black">per {service.unit}</span>
                </div>
              ) : (
                <div>
                  <span className="text-lg font-semibold text-indigo-600">
                    ₹{service.regularPrice.toFixed(2)}
                  </span>
                  <span className="block text-sm text-black">per {service.unit}</span>
                </div>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-black">Rating</dt>
            <dd className="mt-1 text-sm text-black">
              <div className="flex items-center">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <svg
                      key={value}
                      className={`h-5 w-5 ${
                        value <= (service.rating || 0)
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-black">
                  ({service.totalRatings || 0} reviews)
                </span>
              </div>
            </dd>
          </div>
        </dl>
      </div>

      {/* Reviews Section */}
      <div className="px-4 py-5 sm:px-6 border-t border-gray-200">
        <h3 className="text-lg font-medium text-black">Reviews</h3>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-black">No reviews yet</p>
        ) : (
          <div className="mt-4 space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="border-b border-gray-200 pb-4 last:border-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <svg
                          key={value}
                          className={`h-4 w-4 ${
                            value <= review.rating
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-black">
                      by {review.userId.name}
                    </span>
                  </div>
                  <span className="text-sm text-black">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-black">{review.review}</p>
                <p className="mt-1 text-sm text-black">
                  Helper: {review.helperId.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 