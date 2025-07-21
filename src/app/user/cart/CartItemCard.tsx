'use client';

import { TrashIcon } from '@heroicons/react/24/outline';
import { CartItem } from './types';

interface CartItemCardProps {
  item: CartItem;
  onQuantityChange: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
}

export default function CartItemCard({ item, onQuantityChange, onRemoveItem }: CartItemCardProps) {
  // Defensive price checks (do NOT apply subscription discount here)
  let displayPrice = (item.serviceId && typeof item.serviceId.actualPrice === 'number' && !isNaN(item.serviceId.actualPrice))
    ? item.serviceId.actualPrice
    : (item.serviceId && typeof item.serviceId.regularPrice === 'number' && !isNaN(item.serviceId.regularPrice))
      ? item.serviceId.regularPrice
      : 0;
  let originalPrice = (item.serviceId && typeof item.serviceId.regularPrice === 'number' && !isNaN(item.serviceId.regularPrice))
    ? item.serviceId.regularPrice
    : 0;

  return (
    <li className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-medium text-black">
            {item.serviceId.name}
          </h3>
          <p className="mt-1 text-sm text-black">
            {item.serviceId.description}
          </p>
          <div className="mt-2 flex items-center text-sm text-black">
            <span>Helper: {item.helperId.name}</span>
            <span className="mx-2">•</span>
            <span>Rating: {item.helperId.rating ? item.helperId.rating.toFixed(1) : 'No ratings yet'}</span>
          </div>
          <div className="mt-2 text-sm text-black">
            <span>Date: {new Date(item.date).toLocaleDateString()}</span>
            <span className="mx-2">•</span>
            <span>Time: {item.timeSlot === 'morning' ? 'Morning (6 AM - 12 PM)' : 'Afternoon (12 PM - 6 PM)'}</span>
          </div>
        </div>
        <div className="ml-6 flex items-center">
          <div className="flex items-center border rounded-lg">
            <button
              onClick={() => onQuantityChange(item._id, item.quantity - 1)}
              className="px-3 py-1 text-gray-600 hover:text-gray-700"
            >
              -
            </button>
            <span className="px-3 py-1">{item.quantity}</span>
            <button
              onClick={() => onQuantityChange(item._id, item.quantity + 1)}
              className="px-3 py-1 text-gray-600 hover:text-gray-700"
            >
              +
            </button>
          </div>
          <div className="ml-6 flex items-center">
            <span className="text-lg font-medium text-black">
              {(displayPrice !== originalPrice) ? (
                <div>
                  <span className="text-indigo-600">
                    ₹{typeof displayPrice === 'number' && !isNaN(displayPrice) ? (displayPrice * item.quantity).toFixed(2) : '0.00'}
                  </span>
                  <span className="ml-2 text-sm text-black line-through">
                    ₹{typeof originalPrice === 'number' && !isNaN(originalPrice) ? (originalPrice * item.quantity).toFixed(2) : '0.00'}
                  </span>
                </div>
              ) : (
                <span>₹{typeof originalPrice === 'number' && !isNaN(originalPrice) ? (originalPrice * item.quantity).toFixed(2) : '0.00'}</span>
              )}
            </span>
            <button
              onClick={() => onRemoveItem(item._id)}
              className="ml-4 text-gray-400 hover:text-gray-500"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
} 