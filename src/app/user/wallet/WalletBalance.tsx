'use client';

import { useState } from 'react';

interface WalletBalanceProps {
  balance: number;
  balanceLoading: boolean;
  loading: boolean;
  onAddToWallet: () => void;
  onAddMoney: () => void;
  onAmountChange: (amount: number) => void;
  addAmount: number;
}

export default function WalletBalance({
  balance,
  balanceLoading,
  loading,
  onAddToWallet,
  onAddMoney,
  onAmountChange,
  addAmount
}: WalletBalanceProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddToWallet = () => {
    setShowAddModal(true);
    onAddToWallet();
  };

  const handleAddMoney = () => {
    onAddMoney();
    setShowAddModal(false);
  };

  const handleCancel = () => {
    setShowAddModal(false);
    onAmountChange(0);
  };

  return (
    <div className="w-full md:w-1/3 p-8 flex flex-col items-center border-r border-gray-200 bg-gray-100">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">My Wallet</h1>
      {balanceLoading ? (
        <div className="flex items-center mb-2">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-indigo-500"></div>
          <span className="ml-2 text-gray-700">Loading...</span>
        </div>
      ) : (
        <div className="text-4xl font-semibold text-indigo-600 mb-2">₹{balance.toFixed(2)}</div>
      )}
      <button
        className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 shadow"
        onClick={handleAddToWallet}
      >
        Add to Wallet
      </button>
      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-8 rounded shadow-lg w-80 border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 text-gray-900">Add to Wallet</h2>
            <label className="block text-gray-800 mb-1">Amount</label>
            <input
              type="number"
              min={1}
              value={addAmount}
              onChange={(e) => onAmountChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4 text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter amount"
            />
            <div className="flex justify-end space-x-2">
              <button
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                onClick={handleAddMoney}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Pay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 