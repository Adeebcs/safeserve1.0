import mongoose, { Schema, Document } from 'mongoose';

export interface IWalletTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number;
  type: 'credit' | 'debit';
  status: 'success' | 'failed';
  createdAt: Date;
  orderId?: string; // Changed to string to store Razorpay order IDs
  description?: string;
  balance?: number; // Balance after this transaction
}

const walletTransactionSchema = new Schema<IWalletTransaction>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  createdAt: { type: Date, default: Date.now },
  orderId: { type: String }, // Changed to String to store Razorpay order IDs
  description: { type: String },
  balance: { type: Number } // Balance after this transaction
});

// Clear any existing model to force recompilation
if (mongoose.models.WalletTransaction) {
  delete mongoose.models.WalletTransaction;
}
export const WalletTransaction = mongoose.model<IWalletTransaction>('WalletTransaction', walletTransactionSchema); 