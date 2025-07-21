import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscriptionPlan extends Document {
  name: string;
  price: number;
  duration_days: number;
  service_discount: number;
  helper_replacement: boolean;
  refund_on_cancel: number;
  exclusive_deals: boolean;
  wallet_cashback: number;
  chat_feature: boolean;
  video_call_feature: boolean;
  created_at: Date;
}

const SubscriptionPlanSchema = new Schema<ISubscriptionPlan>({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration_days: { type: Number, required: true },
  service_discount: { type: Number, required: true },
  helper_replacement: { type: Boolean, required: true },
  refund_on_cancel: { type: Number, required: true },
  exclusive_deals: { type: Boolean, required: true },
  wallet_cashback: { type: Number, required: true },
  chat_feature: { type: Boolean, required: true },
  video_call_feature: { type: Boolean, required: true },
  created_at: { type: Date, default: Date.now }
});

export const SubscriptionPlan = mongoose.models.SubscriptionPlan || mongoose.model<ISubscriptionPlan>('SubscriptionPlan', SubscriptionPlanSchema); 