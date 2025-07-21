import { NextRequest, NextResponse } from 'next/server';
import { SubscriptionService } from '@/lib/services/SubscriptionService';
import { AdminAuthService } from '@/services/AdminAuthService';

const subscriptionService = new SubscriptionService();
const adminAuthService = new AdminAuthService();

export async function GET(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const minPrice = parseFloat(url.searchParams.get('minPrice') || '0') || undefined;
    const maxPrice = parseFloat(url.searchParams.get('maxPrice') || '0') || undefined;
    const sortBy = url.searchParams.get('sortBy') || 'name';
    const sortOrder = url.searchParams.get('sortOrder') as 'asc' | 'desc' || 'asc';

    const result = await subscriptionService.getSubscriptionPlans({
      page,
      limit,
      search,
      minPrice,
      maxPrice,
      sortBy,
      sortOrder
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch subscription plans' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      plans: result.plans,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('Error fetching subscription plans:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch subscription plans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const data = await request.json();

    const result = await subscriptionService.createSubscriptionPlan({
      name: data.name,
      price: data.price,
      durationDays: data.duration_days ?? data.durationDays,
      serviceDiscount: data.service_discount ?? data.serviceDiscount,
      helperReplacement: data.helper_replacement ?? data.helperReplacement,
      refundOnCancel: data.refund_on_cancel ?? data.refundOnCancel,
      exclusiveDeals: data.exclusive_deals ?? data.exclusiveDeals,
      walletCashback: data.wallet_cashback ?? data.walletCashback,
      chatFeature: data.chat_feature ?? data.chatFeature,
      videoCallFeature: data.video_call_feature ?? data.videoCallFeature
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create subscription plan' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      plan: result.plan
    });
  } catch (error: any) {
    console.error('Error creating subscription plan:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create subscription plan' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = await adminAuthService.verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get id from query params
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'No subscription plan id provided' },
        { status: 400 }
      );
    }

    const result = await subscriptionService.deleteSubscriptionPlan({ planId: id });
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to delete subscription plan' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, plan: result.plan });
  } catch (error: any) {
    console.error('Error deleting subscription plan:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete subscription plan' },
      { status: 500 }
    );
  }
} 