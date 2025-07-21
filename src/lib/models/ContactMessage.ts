import mongoose, { Schema, Document } from 'mongoose';

export interface IContactMessage extends Document {
  firstName: string;
  lastName: string;
  mobile: string;
  email: string;
  type: 'enquiry' | 'feedback' | 'complaint';
  orderId?: string;
  message: string;
  status: 'posted' | 'read' | 'responded';
  createdAt: Date;
}

const ContactMessageSchema: Schema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  type: { type: String, enum: ['enquiry', 'feedback', 'complaint'], required: true },
  orderId: { type: String },
  message: { type: String, required: true },
  status: { type: String, enum: ['posted', 'read', 'responded'], default: 'posted' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.ContactMessage || mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema); 