export interface Order {
  _id: string;
  orderId: string;
  userId: {
    name: string;
    email: string;
  };
  serviceId: {
    name: string;
    unit: string;
  };
  helperId: {
    name: string;
    email: string;
  };
  quantity: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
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