import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';
import { ContactMessageService } from '@/services/ContactMessageService';
import connectToDatabase from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const token = req.cookies.get('adminToken')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const adminAuthService = new AdminAuthService();
    const decoded = await adminAuthService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('adminId' in decoded)) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const status = searchParams.get('status') || '';

    const contactMessageService = new ContactMessageService();
    const result = await contactMessageService.getMessagesWithFilters({
      page,
      limit,
      search,
      type,
      status
    });

    return NextResponse.json({
      success: true,
      messages: result.messages,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('Admin messages error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch messages' },
      { status: 500 }
    );
  }
} 