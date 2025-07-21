import { NextRequest, NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { OfferService } from '@/lib/services/OfferService';

const offerService = container.get<OfferService>('OfferService');

export async function GET() {
  try {
    const result = await offerService.getOffers({});

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch offers' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, offers: result.offers });
  } catch (error) {
    console.error('Error fetching offers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch offers' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log("RECEIVED PAYLOAD (backend):", data);

    // Defensive checks
    if (!data.valid_from || isNaN(new Date(data.valid_from).getTime())) {
      return NextResponse.json({ success: false, error: 'Invalid valid_from date' }, { status: 400 });
    }
    if (!data.discount_type || !data.discount_value) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const result = await offerService.createOffer({
      name: data.name,
      discountType: data.discount_type,
      discountValue: data.discount_value,
      validFrom: new Date(data.valid_from),
      validUntil: new Date(data.valid_until),
      serviceIds: data.service_ids || [],
      categoryIds: data.category_ids || []
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create offer' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, offer: result.offer });
  } catch (error) {
    console.error('Error creating offer:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create offer' },
      { status: 500 }
    );
  }
} 