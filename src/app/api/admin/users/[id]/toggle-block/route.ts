import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const adminAuthService = new AdminAuthService();
    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    
    const currentUser = await User.findById(params.id).select('-password');
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const newBlockedStatus = !currentUser.isBlocked;
    
    const user = await User.findByIdAndUpdate(
      params.id,
      { isBlocked: newBlockedStatus },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Failed to update user' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: user,
      message: `User ${newBlockedStatus ? 'blocked' : 'unblocked'} successfully`
    });
  } catch (error: any) {
    console.error('Error toggling user block:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update user status' },
      { status: 500 }
    );
  }
} 