import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { SubscriptionService } from '@/lib/services/SubscriptionService';

const authService = new AuthService();
const subscriptionService = new SubscriptionService();

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature, 
      planId 
    } = await req.json();

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !planId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required payment verification data' 
      }, { status: 400 });
    }

    const result = await subscriptionService.verifyPayment({
      userId: payload.userId,
      planId,
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      razorpaySignature: razorpay_signature
    });

    if (!result.success) {
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Payment verification failed' 
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      subscription: result.subscription
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ success: false, error: 'Payment verification failed' }, { status: 500 });
  }
} 