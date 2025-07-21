import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  serviceId: mongoose.Types.ObjectId;
  helperId: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
  date: Date;
  timeSlot: 'morning' | 'afternoon';
}

export interface IAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
  phoneNumber: string;
}

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  address: IAddress;
  paymentMethod: 'razorpay' | 'upi' | 'cod' | 'wallet';
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentDetails?: {
    razorpayOrderId?: string;
    paymentId?: string;
    signature?: string;
  };
  couponCode?: string;
  subscriptionPlanId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [{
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
      price: {
        type: Number,
        required: true,
        min: 0,
      },
      date: {
        type: Date,
        required: true,
      },
      timeSlot: {
        type: String,
        enum: ['morning', 'afternoon'],
        required: true,
      },
    }],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    address: {
      street: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
      phoneNumber: {
        type: String,
        required: true,
        validate: {
          validator: function(v: string) {
            return /^\d{10}$/.test(v);
          },
          message: 'Phone number must be 10 digits'
        }
      }
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'upi', 'cod', 'wallet'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    paymentDetails: {
      razorpayOrderId: String,
      paymentId: String,
      signature: String,
    },
    couponCode: {
      type: String,
      required: false,
    },
    subscriptionPlanId: {
      type: Schema.Types.ObjectId,
      ref: 'SubscriptionPlan',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Order = mongoose.models.Order || mongoose.model<IOrder>('Order', orderSchema); 