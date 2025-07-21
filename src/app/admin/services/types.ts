export interface Service {
  _id: string;
  name: string;
  description?: string;
  category: {
    _id: string;
    name: string;
  };
  price: number;
  unit: string;
  isActive: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 