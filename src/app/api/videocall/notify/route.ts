import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { User } from '@/lib/models/User';
import connectToDatabase from '@/lib/db';
import Notification from '@/lib/models/Notification';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const token = req.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    const caller = await authService.getUserFromToken(token);
    
    if (!caller) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { helperId, roomId, callType = 'video' } = await req.json();

    if (!helperId || !roomId) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Get helper information
    const helper = await User.findById(helperId).select('_id name email isOnline');
    
    if (!helper) {
      return NextResponse.json(
        { success: false, error: 'Helper not found' },
        { status: 404 }
      );
    }

    // Create notification data
    const notification = {
      id: `call_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      type: 'video_call_request',
      from: {
        id: caller._id,
        name: caller.name,
        email: caller.email,
        role: caller.role
      },
      to: {
        id: helper._id,
        name: helper.name,
        email: helper.email
      },
      roomId,
      callType,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes expiry
    };

    console.log('=== NOTIFICATION CREATION DEBUG ===');
    console.log('Caller:', caller.name, caller.email, 'ID:', caller._id.toString());
    console.log('Helper:', helper.name, helper.email, 'ID:', helper._id.toString());
    console.log('Helper ID from request:', helperId, 'Type:', typeof helperId);
    console.log('Room ID:', roomId);

    // Store notification in database
    const notificationDoc = new Notification(notification);
    await notificationDoc.save();
    console.log('Notification stored in database with ID:', notification.id);
    console.log('Notification data:', notification);

    return NextResponse.json({
      success: true,
      notification,
      message: `Video call request sent to ${helper.name}`
    });

  } catch (error: any) {
    console.error('Error sending video call notification:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send notification' },
      { status: 500 }
    );
  }
} 