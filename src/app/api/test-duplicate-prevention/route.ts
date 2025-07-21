import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { OrderService } from '@/lib/services/OrderService';
import { container } from '@/lib/container';

const authService = new AuthService();
const orderService = container.get<OrderService>('OrderService');

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    
    console.log('[TestDuplicatePrevention] Testing with data:', {
      userId: payload.userId,
      itemsCount: body.items?.length,
      totalAmount: body.totalAmount
    });

    // Try to create the same order twice rapidly
    const result1 = await orderService.createOrder({
      userId: payload.userId.toString(),
      items: body.items,
      address: body.address,
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode,
      subscriptionPlanId: body.subscriptionPlanId,
      walletCashbackAmount: body.walletCashbackAmount
    });

    console.log('[TestDuplicatePrevention] First attempt result:', result1);

    // Try to create the same order again immediately
    const result2 = await orderService.createOrder({
      userId: payload.userId.toString(),
      items: body.items,
      address: body.address,
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode,
      subscriptionPlanId: body.subscriptionPlanId,
      walletCashbackAmount: body.walletCashbackAmount
    });

    console.log('[TestDuplicatePrevention] Second attempt result:', result2);

    return NextResponse.json({
      success: true,
      firstAttempt: result1,
      secondAttempt: result2,
      duplicatePreventionWorking: !result1.success || !result2.success,
      message: !result1.success || !result2.success 
        ? 'Duplicate prevention is working!' 
        : 'Duplicate prevention failed - both orders were created'
    });
  } catch (error) {
    console.error('Error in test duplicate prevention:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Test failed' },
      { status: 500 }
    );
  }
} 