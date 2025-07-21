import { NextRequest, NextResponse } from 'next/server';
import { OrderService } from '@/lib/services/OrderService';

const orderService = new OrderService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    // Use the new getOrdersForAdmin method
    const result = await orderService.getOrdersForAdmin({ page, limit }, search);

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
    console.error('Error fetching orders for admin:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
} 