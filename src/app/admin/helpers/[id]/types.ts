export interface Address {
  houseFlatName: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Attachment {
  name: string;
  type: string;
  size: number;
  uploadedAt: Date;
}

export interface Helper {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: Address;
  role: 'helper';
  isBlocked: boolean;
  isVerified: boolean;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  languages?: string[];
  experience?: string;
  achievements?: string[];
  attachments: Attachment[];
  createdAt: string;
} 