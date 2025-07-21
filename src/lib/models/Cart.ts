import mongoose, { Schema, Document } from 'mongoose';

export interface ICart extends Document {
  userId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  helperId: mongoose.Types.ObjectId;
  quantity: number;
  date: Date;
  timeSlot: string;
  createdAt: Date;
  updatedAt: Date;
}

const cartSchema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    helperId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      enum: ['morning', 'afternoon'],
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index to prevent duplicate items
cartSchema.index({ userId: 1, serviceId: 1, helperId: 1, date: 1, timeSlot: 1 }, { unique: true });

export const Cart = mongoose.models.Cart || mongoose.model<ICart>('Cart', cartSchema); 