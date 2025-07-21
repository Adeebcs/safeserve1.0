export interface Order {
  _id: string;
  orderNumber: string;
  user: {
    name: string;
    email: string;
  };
  service: {
    name: string;
    unit: string;
  };
  quantity: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 