import { NextRequest, NextResponse } from 'next/server';
import { OrderService } from '@/lib/services/OrderService';

const orderService = new OrderService();

export async function GET(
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

    console.log('Admin fetching order details for ID:', id);
    
    // For admin, we don't pass userId - admin can see any order
    const result = await orderService.getOrderById(id);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch order' },
        { status: 404 }
      );
    }

    // Transform order for admin view
    const order = result.order;
    const firstItem = order.items?.[0] || {};
    const transformedOrder = {
      _id: order._id,
      orderNumber: order.orderNumber,
      user: {
        name: order.userId?.name || 'N/A',
        email: order.userId?.email || 'N/A'
      },
      helper: {
        name: firstItem.helperId?.name || 'N/A',
        email: firstItem.helperId?.email || 'N/A'
      },
      service: {
        name: firstItem.serviceId?.name || 'N/A',
        unit: firstItem.serviceId?.unit || 'N/A'
      },
      quantity: firstItem.quantity || 0,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt
    };

    console.log('Admin order found:', transformedOrder);
    return NextResponse.json({ success: true, order: transformedOrder });
  } catch (error: any) {
    console.error('Error fetching order for admin:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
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

    const body = await request.json();
    console.log('Admin updating order:', id, 'with data:', body);

    const result = await orderService.updateOrder(id, { status: body.status });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to update order' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, order: result.order });
  } catch (error: any) {
    console.error('Error updating order for admin:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update order' },
      { status: 500 }
    );
  }
} 