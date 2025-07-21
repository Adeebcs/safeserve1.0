'use client';

import { useRef } from 'react';
import { Category } from './types';

interface SearchAndFilterProps {
  rawSearchTerm: string;
  selectedCategory: string;
  categories: Category[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
}

export default function SearchAndFilter({
  rawSearchTerm,
  selectedCategory,
  categories,
  onSearchChange,
  onCategoryChange
}: SearchAndFilterProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <div className="mb-6">
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search services..."
          value={rawSearchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-black"
        />
      </div>

      <div className="mb-6">
        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black bg-white"
          style={{ color: 'black' }}
        >
          <option value="" style={{ color: 'black' }}>All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id} style={{ color: 'black' }}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
} 