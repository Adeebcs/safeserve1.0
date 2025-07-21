'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { userFetch, userFetchJson } from '@/lib/userFetch';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import ServiceDetails from './ServiceDetails';
import BookingForm from './BookingForm';
import { replaceAlert, showSuccess, showWarning, showError } from '@/lib/utils/toastUtils';
import { ServiceDetail, Helper, TimeSlot, Review } from '../types';

export default function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [service, setService] = useState<ServiceDetail | null>(null);
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedHelper, setSelectedHelper] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);

  // Calculate date constraints
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 30);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  // Time slots
  const timeSlots: TimeSlot[] = [
    { id: 'morning', label: 'Morning (9 AM - 12 PM)', startTime: '09:00', endTime: '12:00' },
    { id: 'afternoon', label: 'Afternoon (2 PM - 5 PM)', startTime: '14:00', endTime: '17:00' }
  ];

  useEffect(() => {
    const resolveParams = async () => {
      const resolved = await params;
      setResolvedParams(resolved);
    };
    resolveParams();
  }, [params]);

  useEffect(() => {
    if (resolvedParams) {
      fetchServiceDetails();
    }
  }, [resolvedParams]);

  const fetchServiceDetails = async () => {
    try {
      const [serviceData, helpersData, reviewsData] = await Promise.all([
        userFetchJson(`/api/services/${resolvedParams!.id}`),
        userFetchJson(`/api/helpers/available?serviceId=${resolvedParams!.id}`),
        userFetchJson(`/api/reviews?serviceId=${resolvedParams!.id}`)
      ]);

      if (serviceData.success) setService(serviceData.service);
      if (helpersData.success) setHelpers(helpersData.helpers);
      if (reviewsData.success) setReviews(reviewsData.reviews);
    } catch (error) {
      console.error('Error fetching service details:', error);
      setError('Failed to load service details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedHelper) {
      replaceAlert.validationError('helper');
      return;
    }

    if (!selectedDate) {
      replaceAlert.validationError('date');
      return;
    }

    if (!selectedTimeSlot) {
      replaceAlert.validationError('time slot');
      return;
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: service?._id,
          helperId: selectedHelper,
          quantity,
          date: selectedDate,
          timeSlot: selectedTimeSlot.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error(data.error || 'Failed to add to cart');
      }

      // Only redirect to cart if successful
      showSuccess('Service added to cart successfully!');
      router.push('/user/cart');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add to cart';
      
      // Show error message to user using toast instead of alert
      if (errorMessage.includes('already booked') || errorMessage.includes('already in cart')) {
        showWarning(errorMessage);
      } else {
        showError(err, 'Failed to add to cart. Please try again.');
        // Only set error state for non-booking related errors
        setError(errorMessage);
      }
      
      // Don't redirect on error - let user see the error and try again
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">Loading service details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-red-600">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-gray-500">Service not found</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            {/* Left Column - Service Details */}
            <div className="lg:col-span-7">
              <ServiceDetails 
                service={service}
                reviews={reviews}
                serviceId={resolvedParams?.id || ''}
              />
            </div>

            {/* Right Column - Booking Form */}
            <div className="mt-8 lg:mt-0 lg:col-span-5">
              <BookingForm
                service={service}
                helpers={helpers}
                selectedHelper={selectedHelper}
                selectedDate={selectedDate}
                selectedTimeSlot={selectedTimeSlot}
                quantity={quantity}
                minDate={minDate}
                maxDateStr={maxDateStr}
                timeSlots={timeSlots}
                onHelperChange={setSelectedHelper}
                onDateChange={setSelectedDate}
                onTimeSlotChange={setSelectedTimeSlot}
                onQuantityChange={setQuantity}
                onAddToCart={handleAddToCart}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 