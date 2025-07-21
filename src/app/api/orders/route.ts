import { NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { AuthService } from '@/lib/services/AuthService';
import { OrderService } from '@/lib/services/OrderService';
import { AdminAuthService } from '@/services/AdminAuthService';
import { NextRequest } from 'next/server';

const authService = container.get<AuthService>('AuthService');
const orderService = container.get<OrderService>('OrderService');

export async function GET(request: Request) {
  try {
    // Check for admin token in cookies
    const adminToken = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];
    let isAdmin = false;
    let userId: string | null = null;

    if (adminToken) {
      const adminAuthService = new AdminAuthService();
      const decoded = await adminAuthService.verifyToken(adminToken);
      if (decoded && decoded.adminId) {
        isAdmin = true;
      }
    }

    // If not admin, check for user token in cookies
    if (!isAdmin) {
      const token = request.headers.get('cookie')?.split(';')
        .find(c => c.trim().startsWith('token='))
        ?.split('=')[1];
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
      userId = decoded.userId;
    }

    // Get pagination parameters from URL
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = 10;

    const result = await orderService.getOrders(userId || undefined, undefined, {
      page,
      limit
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch orders' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      orders: result.orders,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('Error in orders API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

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

    const userId = payload.userId;
    console.log('Order Creation Debug - Starting:', { userId });

    const body = await request.json();
    console.log('Order Creation Debug - Request body:', {
      items: body.items?.length,
      address: body.address,
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode,
      subscriptionPlanId: body.subscriptionPlanId,
      walletCashbackAmount: body.walletCashbackAmount,
      paymentId: body.paymentId,
      orderId: body.orderId,
      signature: body.signature
    });

    // Try transaction-based order creation first
    console.log('[Orders API] Attempting transaction-based order creation');
    let result = await orderService.createOrderWithTransaction({
      userId: userId.toString(),
      items: body.items,
      address: body.address,
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode,
      subscriptionPlanId: body.subscriptionPlanId,
      walletCashbackAmount: body.walletCashbackAmount,
      paymentId: body.paymentId,
      orderId: body.orderId,
      signature: body.signature
    });

    // If transaction fails, fall back to regular order creation
    if (!result.success) {
      console.log('[Orders API] Transaction failed, falling back to regular order creation');
      result = await orderService.createOrder({
        userId: userId.toString(),
        items: body.items,
        address: body.address,
        paymentMethod: body.paymentMethod,
        couponCode: body.couponCode,
        subscriptionPlanId: body.subscriptionPlanId,
        walletCashbackAmount: body.walletCashbackAmount,
        paymentId: body.paymentId,
        orderId: body.orderId,
        signature: body.signature
      });
    } else {
      console.log('[Orders API] Transaction-based order creation successful');
    }

    if (!result.success) {
      console.error('Order Creation API Error:', {
        success: result.success,
        error: result.error,
        userId
      });
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Failed to create order' 
      }, { status: 400 });
    }

    console.log('Order Creation Debug - Order created:', {
      orderId: result.order?._id,
      status: result.order?.status,
      paymentStatus: result.order?.paymentStatus
    });

    return NextResponse.json({
      success: true,
      order: {
        _id: result.order?._id,
        status: result.order?.status,
        paymentStatus: result.order?.paymentStatus
      }
    });
  } catch (error) {
    console.error('Order Creation Debug - Error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    );
  }
} 