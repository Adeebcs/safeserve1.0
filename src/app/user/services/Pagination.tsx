'use client';

import { Pagination as PaginationType } from './types';

interface PaginationProps {
  pagination: PaginationType | null;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ pagination, currentPage, onPageChange }: PaginationProps) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex justify-center items-center mt-8 space-x-2">
      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
        <button
          key={pageNum}
          className={`px-4 py-2 rounded ${pageNum === currentPage ? 'bg-indigo-600 text-white font-bold' : 'bg-white text-indigo-600 border border-indigo-600'} transition-colors`}
          onClick={() => onPageChange(pageNum)}
          disabled={pageNum === currentPage}
        >
          {pageNum}
        </button>
      ))}
    </div>
  );
} 