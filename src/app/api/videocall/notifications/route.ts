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

    // Only helpers can check for notifications
    if (user.role !== 'helper') {
      return NextResponse.json(
        { success: false, error: 'Only helpers can check notifications' },
        { status: 403 }
      );
    }

    // Get notifications for this helper from database
    console.log('=== NOTIFICATIONS DEBUG ===');
    console.log('Helper requesting notifications:', user.name, user.email);
    console.log('Helper ID:', user._id.toString(), 'Type:', typeof user._id);
    
    const notifications = await Notification.find({
      'to.id': user._id,
      status: { $in: ['pending', 'accepted', 'declined'] },
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });
    
    console.log('Found notifications in database:', notifications.length);
    console.log('All notifications:', notifications);

    return NextResponse.json({
      success: true,
      notifications: notifications
    });

  } catch (error: any) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log('POST request received for notifications'); // Debug log
    await connectToDatabase();
    
    const token = req.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

    if (!token) {
      console.log('No token provided'); // Debug log
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    const user = await authService.getUserFromToken(token);
    
    if (!user) {
      console.log('Invalid token'); // Debug log
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { notificationId, action } = body;
    
    console.log('Request body:', body); // Debug log
    console.log('Notification ID:', notificationId); // Debug log
    console.log('Action:', action); // Debug log

    if (!notificationId || !action) {
      console.log('Missing required parameters'); // Debug log
      return NextResponse.json(
        { success: false, error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Find the notification in database
    console.log('Looking for notification with ID:', notificationId); // Debug log
    
    const notification = await Notification.findOne({ id: notificationId });
    
    if (!notification) {
      console.log('Notification not found in database'); // Debug log
      return NextResponse.json(
        { success: false, error: 'Notification not found' },
        { status: 404 }
      );
    }

    console.log('Found notification:', notification); // Debug log

    // Verify the helper owns this notification
    const notificationHelperId = notification.to.id.toString();
    const currentUserId = user._id.toString();
    console.log('Comparing helper IDs:', notificationHelperId, 'vs', currentUserId); // Debug log
    
    if (notificationHelperId !== currentUserId) {
      console.log('Not authorized - ID mismatch'); // Debug log
      return NextResponse.json(
        { success: false, error: 'Not authorized to respond to this notification' },
        { status: 403 }
      );
    }

    // Update notification status in database
    notification.status = action; // 'accepted' or 'declined'
    notification.respondedAt = new Date();
    await notification.save();
    
    console.log('Notification updated successfully in database:', notification); // Debug log

    return NextResponse.json({
      success: true,
      message: `Call ${action}`,
      notification
    });

  } catch (error: any) {
    console.error('Error responding to notification:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to respond to notification' },
      { status: 500 }
    );
  }
}

// Export the notification model for backward compatibility
export { Notification as pendingNotifications }; 