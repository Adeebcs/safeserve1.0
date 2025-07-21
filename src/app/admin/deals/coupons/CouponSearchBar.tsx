'use client';
import { useRef } from 'react';

interface Props {
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function CouponSearchBar({ searchTerm, onSearchChange }: Props) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mb-6">
      <input
        ref={searchInputRef}
        type="text"
        placeholder="Search coupons..."
        value={searchTerm}
        onChange={onSearchChange}
        className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-black"
      />
    </div>
  );
} 