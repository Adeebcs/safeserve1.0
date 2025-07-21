'use client';

import { useRouter } from 'next/navigation';
import { CartItem } from './types';
import CartItemCard from './CartItemCard';

interface CartListProps {
  cartItems: CartItem[];
  onQuantityChange: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
}

export default function CartList({ cartItems, onQuantityChange, onRemoveItem }: CartListProps) {
  const router = useRouter();

  if (cartItems.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6 text-center">
        <p className="text-black">Your cart is empty</p>
        <button
          onClick={() => router.push('/user/services')}
          className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Browse Services
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <ul className="divide-y divide-gray-200">
        {cartItems.map(item => (
          <CartItemCard
            key={item._id}
            item={item}
            onQuantityChange={onQuantityChange}
            onRemoveItem={onRemoveItem}
          />
        ))}
      </ul>
    </div>
  );
} 