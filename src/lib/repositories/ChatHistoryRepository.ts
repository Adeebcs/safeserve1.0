import { ChatHistory, IChatHistory } from '@/lib/models/ChatHistory';
import { IChatHistoryRepository } from './interfaces';

export class ChatHistoryRepository implements IChatHistoryRepository {
  // Get all chats for a user
  async getUserChats(userId: string): Promise<IChatHistory[]> {
    return await ChatHistory.find({ userId, isActive: true })
      .sort({ updatedAt: -1 })
      .exec();
  }

  // Get all chats for a helper
  async getHelperChats(helperId: string): Promise<IChatHistory[]> {
    return await ChatHistory.find({ helperId, isActive: true })
      .sort({ updatedAt: -1 })
      .exec();
  }

  // Get a specific chat by ID
  async getChatById(chatId: string): Promise<IChatHistory | null> {
    return await ChatHistory.findOne({ chatId, isActive: true }).exec();
  }

  // Get chat between user and helper
  async getChatByUserAndHelper(userId: string, helperId: string): Promise<IChatHistory | null> {
    return await ChatHistory.findOne({ 
      userId, 
      helperId, 
      isActive: true 
    }).exec();
  }

  // Create a new chat
  async createChat(chatData: {
    chatId: string;
    userId: string;
    helperId: string;
    user: { _id: string; name: string; email: string };
    helper: { _id: string; name: string; email: string; phone?: string; services?: string[]; rating?: number };
    lastMessage: { text: string; sender: string; time: string };
  }): Promise<IChatHistory> {
    const chat = new ChatHistory({
      ...chatData,
      messageCount: 1,
      isActive: true
    });
    return await chat.save();
  }

  // Update last message in chat
  async updateLastMessage(chatId: string, lastMessage: { text: string; sender: string; time: string }): Promise<IChatHistory | null> {
    return await ChatHistory.findOneAndUpdate(
      { chatId },
      { 
        lastMessage,
        $inc: { messageCount: 1 },
        updatedAt: new Date()
      },
      { new: true }
    ).exec();
  }

  // Deactivate a chat
  async deactivateChat(chatId: string): Promise<IChatHistory | null> {
    return await ChatHistory.findOneAndUpdate(
      { chatId },
      { isActive: false },
      { new: true }
    ).exec();
  }

  // Get chat statistics
  async getChatStats(userId: string, isHelper: boolean = false): Promise<{ total: number; active: number }> {
    const query = isHelper ? { helperId: userId } : { userId };
    const total = await ChatHistory.countDocuments(query);
    const active = await ChatHistory.countDocuments({ ...query, isActive: true });
    return { total, active };
  }
} 