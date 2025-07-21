import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  id: string;
  type: string;
  from: {
    id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    role: string;
  };
  to: {
    id: mongoose.Types.ObjectId;
    name: string;
    email: string;
  };
  roomId: string;
  callType: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: Date;
  expiresAt: Date;
  respondedAt?: Date;
}

const NotificationSchema = new Schema<INotification>({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  from: {
    id: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, required: true }
  },
  to: {
    id: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true }
  },
  roomId: { type: String, required: true },
  callType: { type: String, required: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['pending', 'accepted', 'declined', 'expired'],
    default: 'pending'
  },
  createdAt: { type: Date, required: true, default: Date.now },
  expiresAt: { type: Date, required: true },
  respondedAt: { type: Date }
});

// Index for efficient queries
NotificationSchema.index({ 'to.id': 1, status: 1 });
NotificationSchema.index({ 'from.id': 1, roomId: 1 });
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema); 