import mongoose, { Document, Model, Types } from 'mongoose';

export interface IService extends Document {
  name: string;
  description?: string;
  unit: string;
  regularPrice: number;
  actualPrice?: number;
  categoryId: Types.ObjectId;
  isDeleted: boolean;
  rating?: number;
  totalRatings?: number;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  unit: {
    type: String,
    required: true,
  },
  regularPrice: {
    type: Number,
    required: true,
  },
  actualPrice: {
    type: Number,
    default: null,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  totalRatings: {
    type: Number,
    default: 0,
    min: 0,
  },
}, { timestamps: true });

export const Service = mongoose.models.Service || mongoose.model<IService>('Service', serviceSchema); 