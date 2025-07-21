import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { PaymentService } from '@/lib/services/PaymentService';
import { OrderRepository } from '@/lib/repositories/OrderRepository';

const authService = new AuthService();
const paymentService = new PaymentService();
const orderRepository = new OrderRepository();

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - No token provided' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { error: 'Unauthorized - Invalid token' },
        { status: 401 }
      );
    }

    const { orderId, razorpayOrderId, paymentId, signature } = await request.json();

    // Handle failed payments
    if (paymentId === 'failed') {
      const order = await orderRepository.update(orderId, {
        paymentStatus: 'failed',
        status: 'pending'
      });

      if (!order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ 
        success: true,
        order: {
          id: order._id,
          status: order.status,
          paymentStatus: order.paymentStatus
        }
      });
    }

    // Handle successful payments
    const result = await paymentService.verifyOrderPayment({
      orderId,
      razorpayOrderId,
      paymentId,
      signature,
      userId: decoded.userId
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to verify payment' },
        { status: 400 }
      );
    }

    return NextResponse.json({ 
      success: true,
      order: {
        id: result.order?._id,
        status: result.order?.status,
        paymentStatus: result.order?.paymentStatus
      }
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { 
        error: 'Failed to verify payment',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 