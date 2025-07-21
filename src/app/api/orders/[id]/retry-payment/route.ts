import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { OrderService } from '@/lib/services/OrderService';

const authService = new AuthService();
const orderService = new OrderService();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await context.params;
    const { id } = resolvedParams;
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Fetch the order
    const result = await orderService.getOrderById(id, decoded.userId);
    if (!result.success || !result.order) {
      return NextResponse.json(
        { success: false, error: result.error || 'Order not found' },
        { status: 404 }
      );
    }
    const order = result.order;

    // Only allow retry if paymentStatus is 'failed' and status is 'pending'
    if (order.paymentStatus !== 'failed' || order.status !== 'pending') {
      return NextResponse.json(
        { success: false, error: 'Order is not eligible for payment retry' },
        { status: 400 }
      );
    }

    // Update payment method if provided
    const body = await request.json();
    let updatedOrder = order;
    if (body.paymentMethod && body.paymentMethod !== order.paymentMethod) {
      const updateResult = await orderService.updateOrder(id, { paymentMethod: body.paymentMethod });
      if (!updateResult.success) {
        return NextResponse.json(
          { success: false, error: updateResult.error || 'Failed to update order' },
          { status: 400 }
        );
      }
      updatedOrder = updateResult.order;
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error('Error in retry-payment endpoint:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retry payment' },
      { status: 500 }
    );
  }
} 