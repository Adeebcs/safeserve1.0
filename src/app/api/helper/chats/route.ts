import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { ChatMessage } from '@/lib/models/ChatMessage';

export async function GET(req: NextRequest) {
  try {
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

    // Get all chat sessions for the helper
    const chatSessions = await ChatMessage.aggregate([
      {
        $match: {
          $or: [
            { sender: decoded.userId },
            { 'participants.userId': decoded.userId }
          ]
        }
      },
      {
        $group: {
          _id: '$chatId',
          lastMessage: { $last: '$$ROOT' },
          messageCount: { $sum: 1 }
        }
      },
      {
        $sort: { 'lastMessage.createdAt': -1 }
      }
    ]);

    return NextResponse.json({
      success: true,
      chats: chatSessions
    });
  } catch (error) {
    console.error('Error fetching helper chats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch chats' },
      { status: 500 }
    );
  }
} 