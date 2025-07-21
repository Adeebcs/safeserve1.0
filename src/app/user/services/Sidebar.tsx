'use client';

import { useState } from 'react';
import { Category } from './types';

interface SidebarProps {
  rawSearchTerm: string;
  selectedCategory: string;
  categories: Category[];
  minPrice: number;
  maxPrice: number;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onPriceChange: (min: number, max: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({
  rawSearchTerm,
  selectedCategory,
  categories,
  minPrice,
  maxPrice,
  onSearchChange,
  onCategoryChange,
  onPriceChange,
  isOpen,
  onToggle
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'filters' | 'location'>('search');

  const tabs = [
    { id: 'search', label: 'Search' },
    { id: 'filters', label: 'Filters' },
    { id: 'location', label: 'Location' }
  ] as const;

  const handleMinPriceChange = (value: string) => {
    const numValue = Number(value) || 0;
    const clampedValue = Math.max(0, Math.min(numValue, 100000));
    onPriceChange(clampedValue, Math.max(clampedValue, maxPrice));
  };

  const handleMaxPriceChange = (value: string) => {
    const numValue = Number(value) || 100000;
    const clampedValue = Math.max(0, Math.min(numValue, 100000));
    onPriceChange(Math.min(minPrice, clampedValue), clampedValue);
  };

  const resetFilters = () => {
    onSearchChange('');
    onCategoryChange('');
    onPriceChange(0, 100000);
  };

  const hasActiveFilters = rawSearchTerm || selectedCategory || minPrice > 0 || maxPrice < 100000;

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden mb-4">
        <button
          onClick={onToggle}
          className="w-full bg-white shadow-lg rounded-lg p-4 flex items-center justify-between"
        >
          <span className="text-lg font-medium text-gray-900">Filters</span>
          <svg
            className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Sidebar Content */}
      <div className={`
        ${isOpen ? 'block' : 'hidden'} 
        lg:block 
        w-full lg:w-80 bg-white shadow-lg rounded-lg p-6 h-fit
      `}>
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-3 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <div className="mb-4">
            <button
              onClick={resetFilters}
              className="w-full px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Tab Content */}
        <div className="space-y-6">
          {/* Search Tab */}
          {activeTab === 'search' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Search Services</h3>
              <input
                type="text"
                placeholder="Search services..."
                value={rawSearchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-gray-500"
              />
            </div>
          )}

          {/* Filters Tab */}
          {activeTab === 'filters' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
              
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black bg-white"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range (₹)
                </label>
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice || ''}
                      onChange={(e) => handleMinPriceChange(e.target.value)}
                      min="0"
                      max="100000"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                    />
                    <span className="flex items-center text-gray-500">to</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice || ''}
                      onChange={(e) => handleMaxPriceChange(e.target.value)}
                      min="0"
                      max="100000"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Location Tab */}
          {activeTab === 'location' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Location Filter</h3>
              <div className="text-center py-8 text-gray-500">
                <p>Location filtering feature is currently under development</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
} 