import mongoose, { Schema, Document } from 'mongoose';

export interface IChatHistory extends Document {
  chatId: string;
  userId: string;
  helperId: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  helper: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    services?: string[];
    rating?: number;
  };
  lastMessage: {
    text: string;
    sender: string;
    time: string;
  };
  messageCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ChatHistorySchema = new Schema<IChatHistory>({
  chatId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  helperId: {
    type: String,
    required: true,
    index: true
  },
  user: {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true }
  },
  helper: {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    services: [{ type: String }],
    rating: { type: Number, default: 0 }
  },
  lastMessage: {
    text: { type: String, required: true },
    sender: { type: String, required: true },
    time: { type: String, required: true }
  },
  messageCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
ChatHistorySchema.index({ userId: 1, helperId: 1 });
ChatHistorySchema.index({ helperId: 1, userId: 1 });

export const ChatHistory = mongoose.models.ChatHistory || mongoose.model<IChatHistory>('ChatHistory', ChatHistorySchema); 