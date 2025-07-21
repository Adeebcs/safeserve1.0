import mongoose, { Document } from 'mongoose';

export interface IChatMessage extends Document {
  chatId: string;
  sender: string;
  text: string;
  time: string;
  messageId: string;
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new mongoose.Schema({
  chatId: {
    type: String,
    required: true,
    index: true
  },
  sender: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  messageId: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true
});

// Create indexes for better performance
chatMessageSchema.index({ chatId: 1, createdAt: -1 });

export const ChatMessage = mongoose.models.ChatMessage || mongoose.model<IChatMessage>('ChatMessage', chatMessageSchema); 