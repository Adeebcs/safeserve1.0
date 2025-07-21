import { NextResponse } from 'next/server';
import { contactInfo } from '@/lib/config/contactInfo';

export async function GET() {
  return NextResponse.json({ success: true, contactInfo });
} 