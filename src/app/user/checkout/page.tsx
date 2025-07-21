'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import Footer from '@/components/Footer';
import { userFetch } from '@/lib/userFetch';
import { CartItem, Address, Coupon, SubscriptionPlan } from './types';
import { showWarning } from '@/lib/utils/toastUtils';
import AddressSection from './AddressSection';
import OrderSummary from './OrderSummary';

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<Omit<Address, '_id' | 'isDefault'>>({
    street: '',
    city: '',
    state: '',
    pincode: '',
    phoneNumber: ''
  });
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [walletLoading, setWalletLoading] = useState<boolean>(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan | null>(null);
  const [cashbackMessage, setCashbackMessage] = useState<string | null>(null);
  const [retryOrderId, setRetryOrderId] = useState<string | null>(null);
  const [retryOrder, setRetryOrder] = useState<any>(null);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        // Check if we're already on the login page
        if (window.location.pathname === '/login') {
          return;
        }

        // Verify token with backend
        const response = await fetch('/api/auth/me', {
          credentials: 'include'
        });

        if (!response.ok) {
          router.push('/login');
          return;
        }

        const data = await response.json();
        if (!data.success || data.user.role !== 'user') {
          router.push('/login');
          return;
        }

        // Check for retry order ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const retryId = urlParams.get('retryOrderId');
        if (retryId) {
          setRetryOrderId(retryId);
          await fetchRetryOrder(retryId);
        } else {
          // If token is valid, fetch cart and addresses
          await Promise.all([fetchCartItems(), fetchAddresses(), fetchWalletBalance(), fetchSubscriptionStatus()]);
        }
      } catch (err) {
        console.error('Auth verification error:', err);
        router.push('/login');
      }
    };

    verifyAuth();

    // Load coupon from localStorage if present
    const storedCoupon = localStorage.getItem('appliedCoupon');
    if (storedCoupon) {
      try {
        setAppliedCoupon(JSON.parse(storedCoupon));
      } catch {}
    }
  }, []);

  const fetchCartItems = async () => {
    try {
      const response = await userFetch('/api/cart');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch cart items');
      }
      const data = await response.json();
      setCartItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cart items');
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await userFetch('/api/addresses');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch addresses');
      }
      const data = await response.json();
      if (data.success) {
        setAddresses(data.addresses);
        const defaultAddress = data.addresses.find((addr: Address) => addr.isDefault);
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress._id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch addresses');
    }
  };

  const fetchWalletBalance = async () => {
    setWalletLoading(true);
    try {
      const res = await userFetch('/api/wallet/balance');
      const data = await res.json();
      if (data.success) setWalletBalance(data.balance);
    } catch (err) {
      // ignore for now
    } finally {
      setWalletLoading(false);
    }
  };

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await userFetch('/api/user/subscriptions/status');
      const data = await response.json();
      if (data.success && data.subscription) {
        setSubscriptionPlan({
          ...data.subscription,
          serviceDiscount: Number(data.subscription.serviceDiscount)
        });
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    }
  };

  const fetchRetryOrder = async (orderId: string) => {
    try {
      const response = await userFetch(`/api/orders/${orderId}`);
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch order details');
      }
      const data = await response.json();
      if (data.success && data.order) {
        setRetryOrder(data.order);
        // Set the address from the order
        if (data.order.address) {
          setSelectedAddressId(data.order.address._id);
        }
        // Set payment method from the order
        if (data.order.paymentMethod) {
          setPaymentMethod(data.order.paymentMethod);
        }
        setLoading(false);
      } else {
        setError('Order not found');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order details');
      setLoading(false);
    }
  };

  const handleNewAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewAddress(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveNewAddress = async () => {
    try {
      // Validate pincode (must be 6 digits)
      if (!/^\d{6}$/.test(newAddress.pincode)) {
        setError('Pincode must be exactly 6 digits');
        return;
      }

      // Validate phone number (must be 10 digits)
      if (!/^\d{10}$/.test(newAddress.phoneNumber)) {
        setError('Phone number must be exactly 10 digits');
        return;
      }

      // Validate other required fields
      if (!newAddress.street || !newAddress.city || !newAddress.state) {
        setError('Please fill in all required fields');
        return;
      }

      const response = await fetch('/api/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          ...newAddress,
          isDefault: addresses.length === 0 // Make default if it's the first address
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save address');
      }

      const data = await response.json();
      if (data.success) {
        await fetchAddresses();
        setShowNewAddressForm(false);
        setNewAddress({
          street: '',
          city: '',
          state: '',
          pincode: '',
          phoneNumber: ''
        });
        setError(null); // Clear any previous errors
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save address');
    }
  };

  const calculateItemPrice = (item: CartItem) => {
    let finalPrice = (item.serviceId && typeof item.serviceId.actualPrice === 'number' && !isNaN(item.serviceId.actualPrice))
      ? item.serviceId.actualPrice
      : (item.serviceId && typeof item.serviceId.regularPrice === 'number' && !isNaN(item.serviceId.regularPrice))
        ? item.serviceId.regularPrice
        : 0;
    if (subscriptionPlan && !appliedCoupon) {
      const discountPercent = subscriptionPlan.serviceDiscount;
      if (typeof discountPercent === 'number' && !isNaN(discountPercent)) {
        finalPrice = finalPrice * (1 - discountPercent / 100);
      }
    }
    return finalPrice;
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      let basePrice = (item.serviceId && typeof item.serviceId.actualPrice === 'number' && !isNaN(item.serviceId.actualPrice))
        ? item.serviceId.actualPrice
        : (item.serviceId && typeof item.serviceId.regularPrice === 'number' && !isNaN(item.serviceId.regularPrice))
          ? item.serviceId.regularPrice
          : 0;
      if (subscriptionPlan && !appliedCoupon) {
        const discountPercent = subscriptionPlan.serviceDiscount;
        if (typeof discountPercent === 'number' && !isNaN(discountPercent)) {
          basePrice = basePrice * (1 - discountPercent / 100);
        }
      }
      return total + basePrice * item.quantity;
    }, 0);
  };

  const calculateTotal = () => {
    let total = calculateSubtotal();
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        total = total * (1 - appliedCoupon.discountValue / 100);
      } else {
        total = Math.max(0, total - appliedCoupon.discountValue);
      }
    }
    return typeof total === 'number' && !isNaN(total) ? total : 0;
  };

  const walletCashbackAmount =
    paymentMethod === 'wallet' && subscriptionPlan && !appliedCoupon
      ? Number(((calculateTotal() * (typeof subscriptionPlan.wallet_cashback === 'number' && !isNaN(subscriptionPlan.wallet_cashback) ? subscriptionPlan.wallet_cashback : 0)) / 100).toFixed(2))
      : 0;

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('appliedCoupon');
  };

  const clearCart = async () => {
    try {
      // Clear all cart items for the current user in a single request
      const response = await fetch('/api/cart', {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Cart cleared successfully:', result);
      } else {
        console.error('Failed to clear cart');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      // Don't throw error here as the order is already successful
    }
  };

  const handlePlaceOrder = async () => {
    try {
      // Only check for selectedAddressId if not retrying
      if (!retryOrder && !selectedAddressId) {
        setError('Please select a delivery address');
        return;
      }

      if (!paymentMethod) {
        setError('Please select a payment method');
        return;
      }

      setLoading(true);
      setError(null);

      // If this is a retry payment, use the order's address
      let selectedAddress;
      if (retryOrder) {
        selectedAddress = retryOrder.address;
      } else {
        selectedAddress = addresses.find(addr => addr._id === selectedAddressId);
      }
      
      if (!selectedAddress) {
        setError('Selected address not found');
        return;
      }

      console.log('Checkout Debug - Starting order:', {
        paymentMethod,
        subscriptionPlan: subscriptionPlan ? {
          id: subscriptionPlan._id,
          name: subscriptionPlan.name,
          wallet_cashback: subscriptionPlan.wallet_cashback
        } : null,
        totalAmount: calculateTotal()
      });

      // If this is a retry payment, use the existing order
      if (retryOrder) {
        // Update the existing order with new payment method
        const orderResponse = await fetch(`/api/orders/${retryOrder._id}/retry-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            paymentMethod
          })
        });

        if (!orderResponse.ok) {
          if (orderResponse.status === 401) {
            router.push('/login');
            return;
          }
          const errorData = await orderResponse.json();
          throw new Error(errorData.error || 'Failed to update order for retry');
        }

        const orderData = await orderResponse.json();
        console.log('Order updated for retry:', orderData);

        // Handle payment based on method
        if (paymentMethod === 'razorpay') {
          await handleRazorpayPayment(orderData.order);
        } else if (paymentMethod === 'wallet') {
          await handleWalletPayment(orderData.order);
        } else {
          // For COD, redirect to success page
          router.push(`/user/orders/${orderData.order._id}/success`);
        }
        return;
      }

      // Calculate final prices for items
      const itemsWithPrices = cartItems.map(item => ({
        serviceId: typeof item.serviceId === 'object' ? item.serviceId._id : item.serviceId,
        helperId: typeof item.helperId === 'object' ? item.helperId._id : item.helperId,
        quantity: item.quantity,
        price: calculateItemPrice(item),
        date: item.date,
        timeSlot: item.timeSlot
      }));

      // Create new order
      console.log('[Checkout] Creating order with data:', {
        itemsCount: itemsWithPrices.length,
        totalAmount: calculateTotal(),
        paymentMethod,
        timestamp: new Date().toISOString()
      });
      
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          items: itemsWithPrices,
          address: selectedAddress,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          subscriptionPlanId: subscriptionPlan?._id,
          walletCashbackAmount
        })
      });

      const orderData = await orderResponse.json();
      console.log('[Checkout] Order creation response:', {
        status: orderResponse.status,
        success: orderData.success,
        orderId: orderData.order?._id,
        error: orderData.error
      });

      if (!orderResponse.ok) {
        if (orderResponse.status === 401) {
          router.push('/login');
          return;
        }
        console.error('Order Creation Error:', {
          status: orderResponse.status,
          data: orderData
        });
        throw new Error(orderData.error || 'Failed to create order');
      }

      console.log('Checkout Debug - Order created:', {
        orderId: orderData.order._id,
        status: orderData.order.status,
        paymentStatus: orderData.order.paymentStatus,
        paymentMethod,
        subscriptionPlanId: subscriptionPlan?._id
      });

      // Add a small delay to ensure order is fully saved
      await new Promise(resolve => setTimeout(resolve, 100));

      // Handle payment based on method
      if (paymentMethod === 'wallet') {
        // Wallet payment logic
        if (walletBalance < calculateTotal()) {
          setError('Insufficient wallet balance.');
          return;
        }
        
        // Process wallet payment using the existing order
        console.log('Processing wallet payment for order:', orderData.order._id);
        const walletPaymentData = {
          orderId: orderData.order._id,
          amount: calculateTotal()
        };
        console.log('Wallet payment request data:', walletPaymentData);
        
        const response = await fetch('/api/wallet/pay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(walletPaymentData)
        });
        
        console.log('Wallet payment response status:', response.status);
        const data = await response.json();
        console.log('Wallet payment response data:', data);
        
        if (!response.ok || !data.success) {
          console.error('Wallet payment failed:', { 
            status: response.status, 
            data,
            requestData: walletPaymentData
          });
          throw new Error(data.error || 'Failed to pay with wallet');
        }
        
        // Show cashback message if eligible
        if (subscriptionPlan && !appliedCoupon && subscriptionPlan.wallet_cashback > 0) {
          const cashback = Number(((calculateTotal() * subscriptionPlan.wallet_cashback) / 100).toFixed(2));
          if (cashback > 0) {
            setCashbackMessage(`You have received ₹${cashback} cashback for your ${subscriptionPlan.name} subscription!`);
            setTimeout(() => setCashbackMessage(null), 8000);
          }
        }
        await clearCart();
        router.push(`/user/orders/${orderData.order._id}/success`);
        return;
      }

      if (paymentMethod === 'razorpay') {
        // Load Razorpay script
        const isLoaded = await loadRazorpay();
        if (!isLoaded) {
          setError('Failed to load payment system');
          return;
        }

        // Use the existing order that was already created above
        console.log('Using existing order for Razorpay:', orderData.order);

        // Create payment
        const paymentResponse = await fetch('/api/create-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            amount: calculateTotal()
          }),
        });

        if (!paymentResponse.ok) {
          const errorData = await paymentResponse.json();
          throw new Error(errorData.error || 'Failed to create payment');
        }

        const data = await paymentResponse.json();
        console.log('Payment created:', data);

        // Initialize Razorpay
        const options = {
          key: 'rzp_test_i9izUUefx8Qaog',
          amount: data.amount,
          currency: data.currency,
          name: "SafeServe",
          description: "Payment for your order",
          order_id: data.id,
          handler: async function (response: any) {
            try {
              console.log('Payment response:', response);

              // Verify the payment to update status from pending to completed
              const verifyResponse = await fetch('/api/orders/verify-payment', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                  orderId: orderData.order._id,
                  razorpayOrderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature
                }),
              });

              if (!verifyResponse.ok) {
                const errorData = await verifyResponse.json();
                console.error('Payment verification failed:', errorData);
                // Log the error but don't throw - the order exists and payment was successful
                // The user can still proceed to the order page
              } else {
                const verifyData = await verifyResponse.json();
                console.log('Payment verified successfully:', verifyData);
                if (verifyData.order) {
                  console.log('Order status updated:', {
                    status: verifyData.order.status,
                    paymentStatus: verifyData.order.paymentStatus
                  });
                }
              }

              // Redirect to success page with the correct order ID
              await clearCart();
              router.push(`/user/orders/${orderData.order._id}/success`);
            } catch (err) {
              console.error('Payment error:', err);
              setError(err instanceof Error ? err.message : 'Failed to process payment');
            }
          },
          modal: {
            ondismiss: async function() {
              console.log('Payment modal dismissed');
              // Payment was cancelled or failed
              try {
                // Update order to failed payment status
                const updateResponse = await fetch('/api/orders/verify-payment', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  credentials: 'include',
                  body: JSON.stringify({
                    orderId: orderData.order._id,
                    paymentId: 'failed',
                    signature: 'failed'
                  }),
                });

                if (updateResponse.ok) {
                  console.log('Order status updated to failed');
                  // Clear cart and redirect to order page for retry
                  await clearCart();
                  router.push(`/user/orders/${orderData.order._id}`);
                }
              } catch (err) {
                console.error('Error handling failed payment:', err);
                // Even if update fails, clear cart and redirect
                await clearCart();
                router.push(`/user/orders/${orderData.order._id}`);
              }
            }
          },
          prefill: {
            name: "Customer",
            email: "customer@example.com",
            contact: "9999999999"
          },
          theme: {
            color: "#4F46E5"
          }
        };

        try {
          const razorpay = new (window as any).Razorpay(options);
          razorpay.open();
        } catch (err) {
          setError('Failed to initialize payment. Please try again.');
        }
      } else {
        // For COD, redirect to success page with the correct order ID
        await clearCart();
        router.push(`/user/orders/${orderData.order._id}/success`);
      }
    } catch (err) {
      console.error('Order error:', err);
      setError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!selectedAddressId && !showNewAddressForm) {
      const errorMsg = 'Please select or enter a delivery address';
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }

    if (showNewAddressForm) {
      if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.pincode || !newAddress.phoneNumber) {
        const errorMsg = 'Please fill in all address fields';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }

      // Validate pincode format (6 digits)
      if (!/^\d{6}$/.test(newAddress.pincode)) {
        const errorMsg = 'Please enter a valid 6-digit pincode';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }

      // Validate phone number format (10 digits)
      if (!/^\d{10}$/.test(newAddress.phoneNumber)) {
        const errorMsg = 'Please enter a valid 10-digit phone number';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }

      // Validate other address fields
      if (newAddress.street.trim().length < 5) {
        const errorMsg = 'Please enter a valid street address';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }

      if (newAddress.city.trim().length < 2) {
        const errorMsg = 'Please enter a valid city name';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }

      if (newAddress.state.trim().length < 2) {
        const errorMsg = 'Please enter a valid state name';
        setError(errorMsg);
        showWarning(errorMsg);
        return false;
      }
    }

    return true;
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async (orderData: any) => {
    // Load Razorpay script
    const isLoaded = await loadRazorpay();
    if (!isLoaded) {
      setError('Failed to load payment system');
      return;
    }

    // Create payment
    const paymentResponse = await fetch('/api/create-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        amount: retryOrder ? retryOrder.totalAmount : calculateTotal()
      }),
    });

    if (!paymentResponse.ok) {
      const errorData = await paymentResponse.json();
      throw new Error(errorData.error || 'Failed to create payment');
    }

    const data = await paymentResponse.json();
    console.log('Payment created:', data);

    // Initialize Razorpay
    const options = {
      key: 'rzp_test_i9izUUefx8Qaog',
      amount: data.amount,
      currency: data.currency,
      name: "SafeServe",
      description: "Payment for your order",
      order_id: data.id,
      handler: async function (response: any) {
        try {
          console.log('Payment response:', response);

          // Verify the payment to update status from pending to completed
          const verifyResponse = await fetch('/api/orders/verify-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              orderId: orderData._id,
              razorpayOrderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            }),
          });

          if (!verifyResponse.ok) {
            const errorData = await verifyResponse.json();
            console.error('Payment verification failed:', errorData);
          } else {
            const verifyData = await verifyResponse.json();
            console.log('Payment verified successfully:', verifyData);
          }

          // Redirect to success page
          if (!retryOrder) {
            await clearCart();
          }
          router.push(`/user/orders/${orderData._id}/success`);
        } catch (err) {
          console.error('Payment error:', err);
          setError(err instanceof Error ? err.message : 'Failed to process payment');
        }
      },
      modal: {
        ondismiss: async function() {
          console.log('Payment modal dismissed');
          // Payment was cancelled or failed
          try {
            // Update order to failed payment status
            const updateResponse = await fetch('/api/orders/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                orderId: orderData._id,
                paymentId: 'failed',
                signature: 'failed'
              }),
            });

            if (updateResponse.ok) {
              console.log('Order status updated to failed');
              // Clear cart and redirect to order page for retry
              if (!retryOrder) {
                await clearCart();
              }
              router.push(`/user/orders/${orderData._id}`);
            }
          } catch (err) {
            console.error('Error handling failed payment:', err);
            // Even if update fails, clear cart and redirect
            if (!retryOrder) {
              await clearCart();
            }
            router.push(`/user/orders/${orderData._id}`);
          }
        }
      },
      prefill: {
        name: "Customer",
        email: "customer@example.com",
        contact: "9999999999"
      },
      theme: {
        color: "#4F46E5"
      }
    };

    try {
      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError('Failed to initialize payment. Please try again.');
    }
  };

  const handleWalletPayment = async (orderData: any) => {
    // Wallet payment logic
    if (walletBalance < (retryOrder ? retryOrder.totalAmount : calculateTotal())) {
      setError('Insufficient wallet balance.');
      return;
    }

    // Call wallet pay API
    const response = await fetch('/api/wallet/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        orderId: orderData._id,
        amount: retryOrder ? retryOrder.totalAmount : calculateTotal()
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to pay with wallet');
    }

    // Show cashback message if eligible
    if (subscriptionPlan && !appliedCoupon && subscriptionPlan.wallet_cashback > 0) {
      const cashback = Number(((retryOrder ? retryOrder.totalAmount : calculateTotal()) * subscriptionPlan.wallet_cashback) / 100).toFixed(2);
      if (Number(cashback) > 0) {
        setCashbackMessage(`You have received ₹${cashback} cashback for your ${subscriptionPlan.name} subscription!`);
        setTimeout(() => setCashbackMessage(null), 8000);
      }
    }

    if (!retryOrder) {
      await clearCart();
    }
    router.push(`/user/orders/${orderData._id}/success`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">Loading checkout...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center text-red-600">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold text-black mb-6">Checkout</h1>

          {/* Cashback message */}
          {cashbackMessage && (
            <div className="mb-4 p-4 bg-green-100 text-green-800 rounded-lg text-center font-semibold">
              {cashbackMessage}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Delivery Address */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-black mb-4">Delivery Address</h2>
                {retryOrder ? (
                  <div className="space-y-2">
                    <div className="border rounded-lg p-4 bg-gray-100">
                      <div className="font-medium text-black">{retryOrder.address.street}</div>
                      <div className="text-sm text-black">{retryOrder.address.city}, {retryOrder.address.state} - {retryOrder.address.pincode}</div>
                      <div className="text-sm text-black">Phone: {retryOrder.address.phoneNumber}</div>
                    </div>
                  </div>
                ) : (
                  !showNewAddressForm ? (
                    <div className="space-y-4">
                      {addresses.length > 0 && (
                        <div className="space-y-4">
                          {addresses.map((address) => (
                            <div
                              key={address._id}
                              className={`border rounded-lg p-4 cursor-pointer ${
                                selectedAddressId === address._id
                                  ? 'border-indigo-500 bg-indigo-50'
                                  : 'border-gray-200'
                              }`}
                              onClick={() => setSelectedAddressId(address._id)}
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium text-black">{address.street}</p>
                                  <p className="text-sm text-black">
                                    {address.city}, {address.state} - {address.pincode}
                                  </p>
                                  <p className="text-sm text-black">
                                    Phone: {address.phoneNumber}
                                  </p>
                                </div>
                                {address.isDefault && (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Default
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowNewAddressForm(true)}
                        className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
                      >
                        Add New Address
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="street" className="block text-sm font-medium text-black">
                          Street Address
                        </label>
                        <input
                          type="text"
                          id="street"
                          name="street"
                          value={newAddress.street}
                          onChange={handleNewAddressChange}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="city" className="block text-sm font-medium text-black">
                            City
                          </label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={newAddress.city}
                            onChange={handleNewAddressChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="state" className="block text-sm font-medium text-black">
                            State
                          </label>
                          <input
                            type="text"
                            id="state"
                            name="state"
                            value={newAddress.state}
                            onChange={handleNewAddressChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="pincode" className="block text-sm font-medium text-black">
                            Pincode
                          </label>
                          <input
                            type="text"
                            id="pincode"
                            name="pincode"
                            value={newAddress.pincode}
                            onChange={handleNewAddressChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="phoneNumber" className="block text-sm font-medium text-black">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            id="phoneNumber"
                            name="phoneNumber"
                            value={newAddress.phoneNumber}
                            onChange={handleNewAddressChange}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-4">
                        <button
                          type="button"
                          onClick={() => setShowNewAddressForm(false)}
                          className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveNewAddress}
                          className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                        >
                          Save Address
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>

              {/* Order Summary */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-black mb-4">Order Summary</h2>
                {retryOrder ? (
                  <div>
                    {retryOrder.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center border-b py-2">
                        <div>
                          <div className="font-medium text-black">{item.serviceId.name}</div>
                          <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                        </div>
                        <div className="font-semibold text-black">₹{item.price}</div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center mt-4">
                      <div className="font-semibold text-black">Total</div>
                      <div className="font-bold text-lg text-black">₹{retryOrder.totalAmount}</div>
                    </div>
                  </div>
                ) : (
                  <OrderSummary
                    cartItems={cartItems}
                    appliedCoupon={appliedCoupon}
                    subscriptionPlan={subscriptionPlan}
                    onPlaceOrder={() => {}}
                    placingOrder={false}
                  />
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-8">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-black mb-4">Payment Method</h2>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      disabled={!!retryOrder}
                      className="mr-2"
                    />
                    Cash on Delivery
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="razorpay"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                      className="mr-2"
                    />
                    Razorpay
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={() => setPaymentMethod('wallet')}
                      className="mr-2"
                    />
                    Wallet (₹{walletBalance.toFixed(2)})
                  </label>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <div className="font-semibold text-black">Subtotal</div>
                  <div className="text-black">₹{retryOrder ? retryOrder.totalAmount : calculateSubtotal()}</div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="font-semibold text-black">Total</div>
                  <div className="font-bold text-lg text-black">₹{retryOrder ? retryOrder.totalAmount : calculateTotal()}</div>
                </div>
                <button
                  className="mt-6 w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-md disabled:opacity-50"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
      <Footer />
    </div>
  );
} 