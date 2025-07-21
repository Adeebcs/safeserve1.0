export interface Helper {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  experience?: string;
  rating?: number;
  totalRatings?: number;
  isBlocked: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 