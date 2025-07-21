import mongoose, { Schema, Document } from 'mongoose';

export interface IOffer extends Document {
  name: string;
  category_ids: mongoose.Types.ObjectId[];
  service_ids: mongoose.Types.ObjectId[];
  user_id: mongoose.Types.ObjectId | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  valid_from: Date;
  valid_until: Date;
  created_at: Date;
}

const OfferSchema = new Schema<IOffer>({
  name: { type: String, required: true },
  category_ids: [{ type: Schema.Types.ObjectId, ref: 'Category', required: true }],
  service_ids: [{ type: Schema.Types.ObjectId, ref: 'Service', required: true }],
  user_id: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  discount_type: { type: String, enum: ['percentage', 'fixed'], required: true },
  discount_value: { type: Number, required: true },
  valid_from: { type: Date, required: true },
  valid_until: { type: Date, required: true },
  created_at: { type: Date, default: Date.now }
});

export const Offer = mongoose.models.Offer || mongoose.model<IOffer>('Offer', OfferSchema); 