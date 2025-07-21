import { NextRequest, NextResponse } from 'next/server';
import { OrderService } from '@/lib/services/OrderService';

const orderService = new OrderService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');

    // Build filters
    const filters: any = {};
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);
    if (status) filters.status = status;
    if (paymentStatus) filters.paymentStatus = paymentStatus;

    const result = await orderService.getSalesForAdmin(filters, { page, limit });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch sales data' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      sales: result.sales,
      summary: result.summary,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('Error fetching sales for admin:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch sales data' },
      { status: 500 }
    );
  }
} 