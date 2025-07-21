import { NextRequest, NextResponse } from 'next/server';
import { SubscriptionPlanRepository } from '@/lib/repositories/SubscriptionPlanRepository';
import connectToDatabase from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const repo = new SubscriptionPlanRepository();
  const resolvedParams = await params;
  const plan = await repo.getById(resolvedParams.id);
  if (!plan) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, subscription: plan });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const repo = new SubscriptionPlanRepository();
  const data = await req.json();
  const resolvedParams = await params;
  const plan = await repo.updateById(resolvedParams.id, data);
  if (!plan) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, subscription: plan });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const repo = new SubscriptionPlanRepository();
  const resolvedParams = await params;
  await repo.deleteById(resolvedParams.id);
  return NextResponse.json({ success: true });
} 