import mongoose, { Document, Model, Types } from 'mongoose';

interface IAttachment {
  name: string;
  data: Buffer;
  type: string;
  size: number;
  uploadedAt: Date;
}

interface IRefreshToken {
  token: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
  isValid: boolean;
}

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: 'user' | 'helper' | 'admin';
  googleId?: string;
  avatar?: string;
  provider: 'local' | 'google';
  isBlocked: boolean;
  isDeleted: boolean;
  isVerified?: boolean;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  languages?: string[];
  experience?: string;
  achievements?: string[];
  address?: {
    houseFlatName?: string;
    locality?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  phoneNumber?: string;
  wallet: number;
  subscription: Types.ObjectId | null;
  subscription_start?: Date | null;
  subscription_end?: Date | null;
  attachments: Types.DocumentArray<IAttachment>;
  services?: Types.ObjectId[];
  rating?: number;
  totalRatings?: number;
  createdAt: Date;
  updatedAt: Date;
  refreshTokens: Types.DocumentArray<IRefreshToken>;
}

const attachmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  data: { type: Buffer },
  type: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false }); // Disable _id for subdocuments

const refreshTokenSchema = new mongoose.Schema({
  token: { type: String, required: true },
  userAgent: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  isValid: { type: Boolean, default: true }
});

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: function(this: any) {
      return this.provider === 'local';
    },
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'helper', 'admin'],
    default: 'user',
  },
  isBlocked: {
    type: Boolean,
    default: false,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  isVerified: {
    type: Boolean,
    default: function(this: any) {
      return this.role === 'helper' ? false : true;
    }
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  avatar: {
    type: String,
  },
  provider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local',
  },
  dob: {
    type: Date,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
  },
  languages: [{
    type: String,
  }],
  experience: {
    type: String,
  },
  achievements: [{
    type: String,
  }],
  address: {
    houseFlatName: { type: String },
    locality: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
  },
  phoneNumber: {
    type: String,
  },
  wallet: {
    type: Number,
    default: 0,
    required: true
  },
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubscriptionPlan',
    default: null
  },
  subscription_start: {
    type: Date,
    default: null
  },
  subscription_end: {
    type: Date,
    default: null
  },
  attachments: [attachmentSchema],
  services: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  }],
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
  refreshTokens: [refreshTokenSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

userSchema.pre('validate', function(next) {
  if (this.provider === 'local' && !this.password) {
    this.invalidate('password', 'Password is required for local authentication');
  }
  next();
});

userSchema.pre('save', function(next) {
  if (this.isModified('attachments')) {
    const UserModel = this.constructor as Model<IUser>;
    UserModel.findById(this._id).then((doc) => {
      if (doc) {
        const updatedAttachments = this.attachments.map((newAttachment) => {
          const existingAttachment = doc.attachments.find(
            (a) => a.name === newAttachment.name
          );
          if (existingAttachment && existingAttachment.data) {
            return {
              ...newAttachment.toObject(),
              data: existingAttachment.data
            };
          }
          return newAttachment.toObject();
        });
        this.attachments = updatedAttachments as any;
      }
      next();
    }).catch(next);
  } else {
    const now = new Date();
    const validTokens = this.refreshTokens.filter(token => 
      token.expiresAt > now && token.isValid
    );
    this.set('refreshTokens', validTokens);
    next();
  }
});

userSchema.methods.getAttachmentData = function(filename: string) {
  const attachment = this.attachments.find((a: any) => a.name === filename);
  return attachment ? attachment.data : null;
};

export const User = mongoose.models.User || mongoose.model<IUser>('User', userSchema); 