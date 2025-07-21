import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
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
    const helper = await User.findOne({ _id: params.id, role: 'helper' }).select('-password');

    if (!helper) {
      return NextResponse.json(
        { message: 'Helper not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(helper);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Failed to fetch helper details' },
      { status: 400 }
    );
  }
} 