import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function GET(
  request: Request,
  { params }: { params: { id: string; filename: string } }
) {
  try {
    // Get token from cookies instead of Authorization header
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    const adminAuthService = new AdminAuthService();
    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const helper = await User.findOne({ _id: params.id, role: 'helper' });

    if (!helper) {
      return NextResponse.json(
        { message: 'Helper not found' },
        { status: 404 }
      );
    }

    const attachment = helper.attachments.find((a: { name: string }) => a.name === params.filename);
    if (!attachment) {
      return NextResponse.json(
        { message: 'Attachment not found' },
        { status: 404 }
      );
    }
    const response = new NextResponse(attachment.data);
    
    response.headers.set('Content-Type', attachment.type);
    response.headers.set('Content-Disposition', `inline; filename="${attachment.name}"`);
    
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Failed to fetch attachment' },
      { status: 400 }
    );
  }
} 