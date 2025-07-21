import mongoose, { Document } from 'mongoose';

export interface IVerificationCode extends Document {
  email: string;
  code: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
  purpose?: string;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const verificationCodeSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['email_verification', 'password_reset', 'phone_verification']
  },
  purpose: {
    type: String
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600 
  }
});

export const VerificationCode = mongoose.models.VerificationCode || mongoose.model<IVerificationCode>('VerificationCode', verificationCodeSchema); 