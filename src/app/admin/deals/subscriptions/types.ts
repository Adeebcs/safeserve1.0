export interface SubscriptionPlan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration?: number; // in days, optional
  duration_days?: number; // also optional, for mapping
  isActive: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 