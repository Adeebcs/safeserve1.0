import { NextRequest, NextResponse } from 'next/server';
import { ContactMessageService } from '@/services/ContactMessageService';

const service = new ContactMessageService();

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const message = await service.postMessage(data);
    return NextResponse.json({ success: true, message });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to post message' }, { status: 400 });
  }
} 