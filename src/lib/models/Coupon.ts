import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
  code: string;
  name: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  valid_from: Date;
  valid_until: Date;
  service_ids?: mongoose.Types.ObjectId[];
  category_ids?: mongoose.Types.ObjectId[];
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: false,
      trim: true
    },
    discount_type: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed']
    },
    discount_value: {
      type: Number,
      required: true,
      min: 0
    },
    valid_from: {
      type: Date,
      required: true
    },
    valid_until: {
      type: Date,
      required: true
    },
    service_ids: [{
      type: Schema.Types.ObjectId,
      ref: 'Service'
    }],
    category_ids: [{
      type: Schema.Types.ObjectId,
      ref: 'Category'
    }],
    is_deleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

couponSchema.index({ valid_from: 1 });
couponSchema.index({ is_deleted: 1 });

export const Coupon = mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', couponSchema); 