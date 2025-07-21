import { NextResponse, NextRequest } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { PaymentService } from '@/lib/services/PaymentService';

const authService = new AuthService();
const paymentService = new PaymentService();

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { amount } = await request.json();

    const result = await paymentService.createPaymentOrder({
      amount,
      userId: payload.userId.toString(),
      currency: 'INR'
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create payment' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      id: result.order?.id,
      amount: result.order?.amount,
      currency: result.order?.currency
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
} 