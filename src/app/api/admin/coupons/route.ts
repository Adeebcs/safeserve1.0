import { NextRequest, NextResponse } from 'next/server';
import { CouponService } from '@/lib/services/CouponService';

const couponService = new CouponService();

export async function GET() {
  try {
    // Return all coupons for admin, not just active
    const result = await couponService.getCoupons({});
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch coupons' },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true, coupons: result.coupons });
  } catch (error) {
    console.error('Error fetching coupons:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch coupons' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log('[Coupon API] Received data:', data);
    
    // Accept both camelCase and snake_case for discountType
    const discountType =
      typeof data.discountType === 'string'
        ? data.discountType.toLowerCase()
        : typeof data.discount_type === 'string'
          ? data.discount_type.toLowerCase()
          : undefined;
    console.log('[Coupon API] discountType after normalization:', discountType);
    const result = await couponService.createCoupon({
      code: data.code,
      name: data.name,
      discountType,
      discountValue: data.discountValue ?? data.discount_value,
      validFrom: new Date(data.validFrom ?? data.valid_from),
      validUntil: new Date(data.validUntil ?? data.valid_until),
      serviceIds: data.serviceIds ?? data.service_ids ?? [],
      categoryIds: data.categoryIds ?? data.category_ids ?? [],
      maxUsage: data.maxUsage ?? data.usage_limit,
      description: data.description,
      // Add other fields as needed
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create coupon' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, coupon: result.coupon });
  } catch (error) {
    console.error('Error creating coupon:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create coupon' },
      { status: 500 }
    );
  }
} 