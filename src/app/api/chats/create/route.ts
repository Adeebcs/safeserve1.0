import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { User } from '@/lib/models/User';
import { ChatMessage } from '@/lib/models/ChatMessage';
import { ChatHistoryRepository } from '@/lib/repositories/ChatHistoryRepository';
import { SubscriptionService } from '@/lib/services/SubscriptionService';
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

    // Check if user has chat feature enabled
    const subscriptionService = new SubscriptionService();
    const hasChatFeature = await subscriptionService.hasChatFeature(decoded.userId);
    
    if (!hasChatFeature) {
      return NextResponse.json(
        { success: false, error: 'Chat feature requires an active subscription' },
        { status: 403 }
      );
    }

    const { helperId } = await req.json();

    if (!helperId) {
      return NextResponse.json(
        { success: false, error: 'Helper ID is required' },
        { status: 400 }
      );
    }

    // Verify helper exists and is a helper
    const helper = await User.findOne({ _id: helperId, role: 'helper' });
    if (!helper) {
      return NextResponse.json(
        { success: false, error: 'Helper not found' },
        { status: 404 }
      );
    }

    // Get user details
    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if chat already exists
    const chatHistoryRepository = new ChatHistoryRepository();
    const existingChat = await chatHistoryRepository.getChatByUserAndHelper(decoded.userId, helperId);
    
    if (existingChat) {
      return NextResponse.json({
        success: true,
        chat: {
          _id: existingChat.chatId,
          user: existingChat.user,
          helper: existingChat.helper,
          lastMessage: existingChat.lastMessage,
          updatedAt: existingChat.updatedAt,
          isVideoCallActive: false
        }
      });
    }

    // Create a unique chat ID
    const chatId = `${decoded.userId}-${helperId}-${Date.now()}`;

    // Create initial welcome message
    const welcomeMessage = new ChatMessage({
      chatId,
      sender: 'system',
      text: `Chat started between ${user.name} and ${helper.name}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageId: `welcome-${Date.now()}`
    });

    await welcomeMessage.save();

    // Create chat history entry
    const chatHistory = await chatHistoryRepository.createChat({
      chatId,
      userId: decoded.userId,
      helperId,
      user: {
        _id: user._id.toString(),
        name: user.name,
        email: user.email
      },
      helper: {
        _id: helper._id.toString(),
        name: helper.name,
        email: helper.email,
        phone: helper.phone || '',
        services: helper.services || [],
        rating: helper.rating || 0
      },
      lastMessage: {
        text: welcomeMessage.text,
        sender: welcomeMessage.sender,
        time: welcomeMessage.time
      }
    });

    return NextResponse.json({
      success: true,
      chat: {
        _id: chatId,
        user: chatHistory.user,
        helper: chatHistory.helper,
        lastMessage: chatHistory.lastMessage,
        updatedAt: chatHistory.updatedAt,
        isVideoCallActive: false
      }
    });
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create chat' },
      { status: 500 }
    );
  }
} 