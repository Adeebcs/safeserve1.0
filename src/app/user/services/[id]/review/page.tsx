'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { ServiceDetail, Helper } from '../../types';
import ReviewForm from './ReviewForm';

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [selectedHelper, setSelectedHelper] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [review, setReview] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await axios.get(`/services/${resolvedParams.id}`);
        setService(response.data.service);
        setHelpers(response.data.helpers);
        if (response.data.helpers.length > 0) {
          setSelectedHelper(response.data.helpers[0]._id);
        }
      } catch (error) {
        console.error('Error fetching service:', error);
        setError('Failed to load service details');
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [resolvedParams.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHelper) {
      setError('Please select a helper');
      return;
    }
    if (!review || review.trim().length < 10) {
      setError('Review must be at least 10 characters long');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        serviceId: resolvedParams.id,
        helperId: selectedHelper,
        rating,
        review,
      };
      console.log('Submitting review payload:', payload);
      await axios.post('/reviews', payload);

      router.push(`/user/services/${resolvedParams.id}`);
    } catch (error: any) {
      console.error('Error submitting review:', error);
      setError(error.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          <div className="text-center text-red-600">Service not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <ReviewForm
          serviceName={service.name}
          helpers={helpers}
          selectedHelper={selectedHelper}
          rating={rating}
          review={review}
          error={error}
          submitting={submitting}
          onHelperChange={setSelectedHelper}
          onRatingChange={setRating}
          onReviewChange={setReview}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
} 