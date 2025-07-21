import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { ChatHistoryRepository } from '@/lib/repositories/ChatHistoryRepository';
import { SubscriptionService } from '@/lib/services/SubscriptionService';
import connectToDatabase from '@/lib/db';

export async function GET(req: NextRequest) {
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

    const userId = decoded.userId;
    const isHelper = decoded.role === 'helper';

    // For users, check if they have chat feature enabled
    if (!isHelper) {
      const subscriptionService = new SubscriptionService();
      const hasChatFeature = await subscriptionService.hasChatFeature(userId);
      
      if (!hasChatFeature) {
        return NextResponse.json(
          { success: false, error: 'Chat feature requires an active subscription' },
          { status: 403 }
        );
      }
    }

    const chatHistoryRepository = new ChatHistoryRepository();
    const chats = isHelper 
      ? await chatHistoryRepository.getHelperChats(userId)
      : await chatHistoryRepository.getUserChats(userId);

    console.log('Raw chats from database:', chats);

    const formattedChats = chats.map(chat => ({
      chatId: chat.chatId,
      user: chat.user,
      helper: chat.helper,
      lastMessage: chat.lastMessage,
      messageCount: chat.messageCount,
      updatedAt: chat.updatedAt,
      createdAt: chat.createdAt
    }));

    console.log('Formatted chats:', formattedChats);

    return NextResponse.json({
      success: true,
      chats: formattedChats
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch chat history' },
      { status: 500 }
    );
  }
} 