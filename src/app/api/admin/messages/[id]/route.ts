import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';
import { ContactMessageService } from '@/services/ContactMessageService';
import connectToDatabase from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const { status } = await req.json();

    if (!status) {
      return NextResponse.json(
        { success: false, error: 'Status is required' },
        { status: 400 }
      );
    }

    const contactMessageService = new ContactMessageService();
    const updatedMessage = await contactMessageService.updateMessageStatus(id, status);

    if (!updatedMessage) {
      return NextResponse.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: updatedMessage
    });
  } catch (error: any) {
    console.error('Admin message update error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update message' },
      { status: 500 }
    );
  }
} 