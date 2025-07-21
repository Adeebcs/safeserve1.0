export interface Attachment {
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
}

export interface Profile {
  _id: string;
  name: string;
  email: string;
  role: string;
  dob: string;
  gender: string;
  languages: string[];
  experience: string;
  achievements: string[];
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  phoneNumber: string;
  avatar: string;
  attachments: Attachment[];
  education: string;
  services: string[];
  certifications: string[];
  isVerified: boolean;
}

export interface Service {
  _id: string;
  name: string;
  description?: string;
  unit: string;
  regularPrice: number;
  actualPrice: number;
  categoryId: {
    _id: string;
    name: string;
  };
}

export interface ProfileFormData extends Partial<Profile> {
  name: string;
  dob: string;
  gender: string;
  languages: string[];
  experience: string;
  achievements: string[];
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  phoneNumber: string;
  avatar: string;
  attachments: Attachment[];
  education: string;
  services: string[];
  certifications: string[];
} 