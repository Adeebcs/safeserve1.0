'use client';

import { Transaction } from './types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

export default function TransactionHistory({
  transactions,
  loading,
  error,
  page,
  totalPages,
  onPageChange,
  onRetry
}: TransactionHistoryProps) {
  if (loading) {
    return (
      <div className="w-full md:w-2/3 p-8 bg-indigo-50">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Transaction History</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="ml-2 text-gray-700">Loading transactions...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full md:w-2/3 p-8 bg-indigo-50">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Transaction History</h2>
        <div className="text-center py-8">
          <div className="text-red-600 mb-2">{error}</div>
          <button 
            onClick={onRetry} 
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="w-full md:w-2/3 p-8 bg-indigo-50">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Transaction History</h2>
        <div className="text-center py-8">
          <div className="text-gray-500 mb-2">No transactions found</div>
          <div className="text-sm text-gray-400">Your transaction history will appear here</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full md:w-2/3 p-8 bg-indigo-50">
      <h2 className="text-xl font-semibold mb-4 text-gray-900">Transaction History</h2>
      <div>
        <table className="min-w-full bg-white border border-gray-200 rounded shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border-b text-left text-gray-800">Date</th>
              <th className="py-2 px-4 border-b text-left text-gray-800">Type</th>
              <th className="py-2 px-4 border-b text-left text-gray-800">Amount</th>
              <th className="py-2 px-4 border-b text-left text-gray-800">Status</th>
              <th className="py-2 px-4 border-b text-left text-gray-800">Description</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx._id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b text-gray-900">{new Date(tx.createdAt).toLocaleString()}</td>
                <td className="py-2 px-4 border-b capitalize text-gray-900">{tx.type}</td>
                <td className="py-2 px-4 border-b text-gray-900">₹{tx.amount}</td>
                <td className="py-2 px-4 border-b capitalize text-gray-900">{tx.status}</td>
                <td className="py-2 px-4 border-b text-gray-900">{tx.description || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex justify-center space-x-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                className={`px-3 py-1 rounded ${p === page ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800 border border-gray-300'} hover:bg-indigo-50`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 