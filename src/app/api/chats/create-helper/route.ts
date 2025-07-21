import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { User } from '@/lib/models/User';
import { ChatMessage } from '@/lib/models/ChatMessage';
import connectToDatabase from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const token = req.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Verify the current user is a helper
    const helper = await User.findOne({ _id: decoded.userId, role: 'helper' });
    if (!helper) {
      return NextResponse.json(
        { success: false, error: 'Only helpers can create helper chats' },
        { status: 403 }
      );
    }

    // For testing, create a chat with a dummy user ID
    const dummyUserId = '507f1f77bcf86cd799439011'; // Dummy MongoDB ObjectId

    // Create a unique chat ID
    const chatId = `${dummyUserId}-${decoded.userId}-${Date.now()}`;

    // Create initial welcome message
    const welcomeMessage = new ChatMessage({
      chatId,
      sender: 'system',
      text: `Test chat started between dummy user and ${helper.name}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageId: `welcome-${Date.now()}`
    });

    await welcomeMessage.save();

    return NextResponse.json({
      success: true,
      chat: {
        _id: chatId,
        user: dummyUserId,
        helper: {
          _id: helper._id,
          name: helper.name,
          email: helper.email,
          phone: helper.phone || '',
          services: helper.services || [],
          rating: helper.rating || 0,
          isOnline: true
        },
        lastMessage: {
          text: welcomeMessage.text,
          sender: welcomeMessage.sender,
          time: welcomeMessage.time
        },
        updatedAt: welcomeMessage.createdAt,
        isVideoCallActive: false
      }
    });
  } catch (error) {
    console.error('Error creating helper chat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create chat' },
      { status: 500 }
    );
  }
} 