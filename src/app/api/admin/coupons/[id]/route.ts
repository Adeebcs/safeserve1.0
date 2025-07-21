import { NextRequest, NextResponse } from 'next/server';
import { CouponRepository } from '@/lib/repositories/CouponRepository';
import connectToDatabase from '@/lib/db';

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  await connectToDatabase();
  const repo = new CouponRepository();
  const coupon = await repo.getById(id);
  if (!coupon) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, coupon });
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  await connectToDatabase();
  const repo = new CouponRepository();
  const data = await req.json();
  const coupon = await repo.updateById(id, data);
  if (!coupon) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, coupon });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  await connectToDatabase();
  const repo = new CouponRepository();
  const coupon = await repo.deleteById(id);
  if (!coupon) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
} 