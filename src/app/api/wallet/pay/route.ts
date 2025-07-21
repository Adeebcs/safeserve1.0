import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { PaymentService } from '@/lib/services/PaymentService';

const authService = new AuthService();
const paymentService = new PaymentService();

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

    const { orderId, amount } = await req.json();
    console.log('[WalletPayAPI] Received request:', { orderId, amount, userId: payload.userId.toString() });

    // Try transaction-based wallet payment first
    console.log('[WalletPayAPI] Attempting transaction-based payment');
    let result = await paymentService.processWalletPaymentWithTransaction({
      userId: payload.userId.toString(),
      orderId,
      amount
    });

    // If transaction fails, fall back to regular wallet payment
    if (!result.success) {
      console.log('[WalletPayAPI] Transaction failed, falling back to regular wallet payment');
      result = await paymentService.processWalletPayment({
        userId: payload.userId.toString(),
        orderId,
        amount
      });
    } else {
      console.log('[WalletPayAPI] Transaction-based payment successful');
    }

    if (!result.success) {
      console.error('[WalletPayAPI] Payment failed:', {
        success: result.success,
        error: result.error,
        userId: payload.userId.toString(),
        orderId,
        amount
      });
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to process wallet payment' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        orderId: result.order?._id,
        status: result.order?.status,
        paymentStatus: result.order?.paymentStatus
      }
    });
  } catch (error) {
    console.error('Error processing wallet payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process wallet payment' },
      { status: 500 }
    );
  }
} 