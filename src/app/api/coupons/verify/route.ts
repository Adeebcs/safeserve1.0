import { NextRequest, NextResponse } from 'next/server';
import { CouponService } from '@/lib/services/CouponService';

const couponService = new CouponService();

interface CartItem {
  serviceId: string;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const { code, items } = await req.json();
    console.log('Verifying coupon:', { code, items });

    const result = await couponService.verifyCoupon({
      code,
      items: items.map((item: CartItem) => ({
        serviceId: item.serviceId,
        quantity: item.quantity
      }))
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to verify coupon' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      coupon: result.coupon
    });
  } catch (error) {
    console.error('Error verifying coupon:', error);
    return NextResponse.json(
      { error: 'Failed to verify coupon' },
      { status: 500 }
    );
  }
} 