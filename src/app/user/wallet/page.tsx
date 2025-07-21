"use client";

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { userFetch, userFetchJson } from '@/lib/userFetch';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import Footer from '@/components/Footer';
import { Transaction } from './types';
import WalletBalance from './WalletBalance';
import TransactionHistory from './TransactionHistory';
import { replaceAlert, validationMessages, showError, showSuccess } from '@/lib/utils/toastUtils';

export default function WalletPage() {
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState(0);
  const [showChangePassword, setShowChangePassword] = useState(false);

  useEffect(() => {
    const fetchWalletData = async () => {
      setBalanceLoading(true);
      try {
        const res = await userFetchJson("/api/wallet/balance");
        if (res.success) {
          setBalance(res.balance);
        } else {
          console.error('Failed to fetch balance:', res.error);
        }
      } catch (error) {
        console.error('Error fetching balance:', error);
      } finally {
        setBalanceLoading(false);
      }
    };

    fetchWalletData();
  }, []);

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await userFetchJson(`/api/wallet/transactions?page=${page}&limit=10`);
        if (res.success) {
          setTransactions(res.transactions);
          setTotalPages(Math.ceil(res.total / 10));
        } else {
          setError(res.error || 'Failed to fetch transactions');
        }
      } catch (error) {
        console.error('Error fetching transactions:', error);
        setError('Failed to fetch transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [page]);

  const handleAddToWallet = () => {
    // This is handled by the WalletBalance component
  };

  const handleAddAmountChange = (amount: number) => {
    setAddAmount(amount);
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        return resolve(true);
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleAddMoney = async () => {
    if (!addAmount || addAmount <= 0) {
      showError(null, validationMessages.enterValidAmount);
      return;
    }

    setLoading(true);
    try {
      // Load Razorpay script first
      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        throw new Error('Failed to load payment system');
      }

      const res = await userFetch('/api/wallet/create-order', {
        method: 'POST',
        body: JSON.stringify({ amount: addAmount }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to create order');
      }

      // Redirect to Razorpay payment
      const options = {
        key: 'rzp_test_i9izUUefx8Qaog', // Hardcoded key
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'SafeServe',
        description: 'Wallet Recharge',
        order_id: data.order.id,
        handler: async function (response: any) {
          try {
            const verifyRes = await userFetch('/api/wallet/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                amount: addAmount
              }),
            });

            const verifyData = await verifyRes.json();
            
            if (!verifyRes.ok) {
              throw new Error(verifyData.error || 'Payment verification failed');
            }

            if (!verifyData.success) {
              throw new Error(verifyData.error || 'Payment verification failed');
            }

            showSuccess('Payment successful! Wallet recharged.');
            setBalance(verifyData.newBalance);
            setAddAmount(0);
            // Refresh transactions
            const res = await userFetchJson(`/api/wallet/transactions?page=${page}&limit=10`);
            if (res.success) {
              setTransactions(res.transactions);
            }
          } catch (error: any) {
            console.error('Payment verification failed:', error);
            showError(`Payment verification failed: ${error.message}`);
          }
        },
        prefill: {
          name: 'User',
          email: 'user@example.com',
        },
        theme: {
          color: '#3B82F6',
        },
      };

      try {
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
      } catch (err) {
        throw new Error('Failed to initialize payment. Please try again.');
      }
    } catch (error: any) {
      console.error('Add money failed:', error);
      showError(`Failed to add money: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <UserHeader showChangePassword={showChangePassword} setShowChangePassword={setShowChangePassword} />
      <div className="flex flex-1">
        <WalletBalance
          balance={balance}
          balanceLoading={balanceLoading}
          loading={loading}
          onAddToWallet={handleAddToWallet}
          onAddMoney={handleAddMoney}
          onAmountChange={handleAddAmountChange}
          addAmount={addAmount}
        />
        <TransactionHistory
          transactions={transactions}
          loading={loading}
          error={error}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          onRetry={handleRetry}
        />
      </div>
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
      <Footer />
    </div>
  );
} 