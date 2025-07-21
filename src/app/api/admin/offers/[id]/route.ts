import { NextRequest, NextResponse } from 'next/server';
import { OfferRepository } from '@/lib/repositories/OfferRepository';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const repo = new OfferRepository();
    const offer = await repo.getById(params.id);
    if (!offer) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, offer });
  } catch (error) {
    console.error('Error fetching offer:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const repo = new OfferRepository();
    const data = await req.json();
    const offer = await repo.updateById(params.id, data);
    if (!offer) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, offer });
  } catch (error) {
    console.error('Error updating offer:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const repo = new OfferRepository();
    const offer = await repo.deleteById(params.id);
    if (!offer) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, offer });
  } catch (error) {
    console.error('Error deleting offer:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
} 