import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { ChatMessage } from '@/lib/models/ChatMessage';
import { ChatHistoryRepository } from '@/lib/repositories/ChatHistoryRepository';
import { User } from '@/lib/models/User';
import { ChatHistory } from '@/lib/models/ChatHistory';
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

    const { searchParams } = new URL(req.url);
    const chatId = searchParams.get('chatId');

    if (!chatId) {
      return NextResponse.json(
        { success: false, error: 'Chat ID is required' },
        { status: 400 }
      );
    }

    // Get messages for this chat
    const messages = await ChatMessage.find({ chatId })
      .sort({ createdAt: 1 })
      .limit(100);

    return NextResponse.json({
      success: true,
      messages: messages.map(msg => ({
        id: msg.messageId,
        sender: msg.sender,
        text: msg.text,
        time: msg.time
      }))
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { success: false, error: 'Failed to fetch messages', details: errorMessage },
      { status: 500 }
    );
  }
}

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

    const { chatId, text } = await req.json();

    console.log('Received message request:', { chatId, text, userId: decoded.userId });

    if (!chatId || !text) {
      console.log('Missing required fields:', { chatId: !!chatId, text: !!text });
      return NextResponse.json(
        { success: false, error: 'Chat ID and text are required' },
        { status: 400 }
      );
    }

    // Get user details for sender name
    const user = await User.findById(decoded.userId);
    const senderName = user ? user.name : decoded.userId;

    // Create new message
    const message = new ChatMessage({
      chatId,
      sender: decoded.userId,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageId: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    });

    await message.save();

    // Update chat history with last message
    const chatHistoryRepository = new ChatHistoryRepository();
    
    try {
      await chatHistoryRepository.updateLastMessage(chatId, {
        text: message.text,
        sender: senderName,
        time: message.time
      });
    } catch (updateError) {
      console.error('Error updating chat history:', updateError);
      // Continue with the response even if chat history update fails
    }

    return NextResponse.json({
      success: true,
      message: {
        id: message.messageId,
        sender: message.sender,
        text: message.text,
        time: message.time
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: errorMessage,
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    return NextResponse.json(
      { success: false, error: 'Failed to send message', details: errorMessage },
      { status: 500 }
    );
  }
} 