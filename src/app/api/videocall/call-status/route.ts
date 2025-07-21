import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';
import Notification from '@/lib/models/Notification';

export async function GET(req: NextRequest) {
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
    const user = await authService.getUserFromToken(token);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Only users can check call status
    if (user.role !== 'user') {
      return NextResponse.json(
        { success: false, error: 'Only users can check call status' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId');

    if (!roomId) {
      return NextResponse.json(
        { success: false, error: 'Room ID is required' },
        { status: 400 }
      );
    }

    // Find notification for this room and user in database
    console.log('=== CALL STATUS DEBUG ===');
    console.log('User checking call status:', user.name, user.email, 'ID:', user._id.toString());
    console.log('Room ID:', roomId);
    
    // Find notification where user is the caller (from field) for this room
    const userNotification = await Notification.findOne({
      roomId: roomId,
      'from.id': user._id,
      expiresAt: { $gt: new Date() }
    });
    
    // If not found by room ID, try to find any notification for this user as caller
    const userNotificationAlt = !userNotification ? await Notification.findOne({
      'from.id': user._id,
      expiresAt: { $gt: new Date() }
    }) : null;
    
    console.log('Looking for notification with roomId:', roomId);
    console.log('User ID:', user._id.toString());
    console.log('Found notification by roomId:', userNotification ? 'YES' : 'NO');
    console.log('Found alternative notification for user:', userNotificationAlt ? 'YES' : 'NO');
    if (userNotificationAlt) {
      console.log('Alternative notification roomId:', userNotificationAlt.roomId);
    }
    
    console.log('Found notification for user:', userNotification);

    // Use the alternative notification if the room ID doesn't match
    const finalNotification = userNotification || userNotificationAlt;

    if (!finalNotification) {
      return NextResponse.json({
        success: true,
        status: 'not_found',
        message: 'No notification found for this user'
      });
    }

    // Check if notification has expired
    if (new Date(finalNotification.expiresAt) <= new Date()) {
      return NextResponse.json({
        success: true,
        status: 'expired',
        message: 'Call has expired'
      });
    }

    return NextResponse.json({
      success: true,
      status: finalNotification.status, // 'pending', 'accepted', 'declined'
      notification: {
        id: finalNotification.id,
        roomId: finalNotification.roomId,
        status: finalNotification.status,
        helper: finalNotification.to,
        createdAt: finalNotification.createdAt,
        expiresAt: finalNotification.expiresAt
      }
    });

  } catch (error: any) {
    console.error('Error checking call status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to check call status' },
      { status: 500 }
    );
  }
} 