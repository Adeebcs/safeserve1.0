"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import OfferHeader from './OfferHeader';
import OfferSearchBar from './OfferSearchBar';
import OfferTable from './OfferTable';
import OfferPagination from './OfferPagination';
import { Offer, PaginationInfo } from './types';

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const router = useRouter();

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      const response = await fetch('/api/admin/offers');
      const data = await response.json();
      if (data.success) {
        setOffers(data.offers);
        setPagination(data.pagination || {
          total: data.offers.length,
          page: 1,
          limit: 10,
          totalPages: Math.ceil(data.offers.length / 10)
        });
      } else {
        setError('Failed to fetch offers');
      }
    } catch (err) {
      setError('Failed to fetch offers');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/deals/offers/${id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this offer? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/admin/offers/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          // Remove the offer from the local state
          setOffers(prev => prev.filter(offer => offer._id !== id));
        } else {
          setError('Failed to delete offer');
        }
      } catch (err) {
        setError('Failed to delete offer');
      }
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    // Optionally, implement search logic here
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    // Optionally, implement pagination logic here
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-10">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10">
      <OfferHeader />
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}
      <OfferSearchBar searchTerm={searchTerm} onSearchChange={handleSearchChange} />
      <OfferTable offers={offers} onEdit={handleEdit} onDelete={handleDelete} />
      <OfferPagination pagination={pagination} onPageChange={handlePageChange} />
    </div>
  );
} 