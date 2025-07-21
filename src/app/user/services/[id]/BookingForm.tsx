'use client';

import { ServiceDetail, Helper, TimeSlot } from '../types';

interface BookingFormProps {
  service: ServiceDetail;
  helpers: Helper[];
  selectedHelper: string;
  selectedDate: string;
  selectedTimeSlot: TimeSlot | null;
  quantity: number;
  minDate: string;
  maxDateStr: string;
  timeSlots: TimeSlot[];
  onHelperChange: (helperId: string) => void;
  onDateChange: (date: string) => void;
  onTimeSlotChange: (timeSlot: TimeSlot) => void;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
}

export default function BookingForm({
  service,
  helpers,
  selectedHelper,
  selectedDate,
  selectedTimeSlot,
  quantity,
  minDate,
  maxDateStr,
  timeSlots,
  onHelperChange,
  onDateChange,
  onTimeSlotChange,
  onQuantityChange,
  onAddToCart
}: BookingFormProps) {
  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-black">Book Service</h3>
        
        {/* Helper Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-black">Select Helper</label>
          <select
            value={selectedHelper}
            onChange={(e) => onHelperChange(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-black bg-white"
            style={{ color: 'black' }}
          >
            <option value="" style={{ color: 'black' }}>Select a helper</option>
            {helpers.map((helper) => (
              <option key={helper._id} value={helper._id} style={{ color: 'black' }}>
                {helper.name} (Rating: {helper.rating ? helper.rating.toFixed(1) : 'No ratings'})
              </option>
            ))}
          </select>
        </div>

        {/* Date Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-black">Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            min={minDate}
            max={maxDateStr}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-black"
          />
        </div>

        {/* Time Slot Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-black">Select Time Slot</label>
          <div className="mt-2 space-y-2">
            {timeSlots.map((slot) => (
              <div key={slot.id} className="flex items-center">
                <input
                  type="radio"
                  id={slot.id}
                  name="timeSlot"
                  value={slot.id}
                  checked={selectedTimeSlot?.id === slot.id}
                  onChange={() => onTimeSlotChange(slot)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                />
                <label htmlFor={slot.id} className="ml-3 block text-sm font-medium text-black">
                  {slot.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Quantity Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-black">Quantity</label>
          <div className="mt-1 flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-l-md text-black bg-gray-50 hover:bg-gray-100"
            >
              -
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => onQuantityChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none border-t border-b border-gray-300 text-center focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-black"
            />
            <button
              type="button"
              onClick={() => onQuantityChange(quantity + 1)}
              className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-r-md text-black bg-gray-50 hover:bg-gray-100"
            >
              +
            </button>
          </div>
        </div>

        {/* Total Price */}
        <div className="mt-6">
          <div className="flex justify-between text-base font-medium text-black">
            <p>Total Price</p>
            <p>
              {service.actualPrice ? (
                <>
                  <span className="text-lg font-semibold text-indigo-600">
                    ₹{(service.actualPrice * quantity).toFixed(2)}
                  </span>
                  <span className="ml-2 text-sm text-black line-through">
                    ₹{(service.regularPrice * quantity).toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-lg font-semibold text-indigo-600">
                  ₹{(service.regularPrice * quantity).toFixed(2)}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Book Now Button */}
        <div className="mt-6">
          <button
            onClick={onAddToCart}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
} 