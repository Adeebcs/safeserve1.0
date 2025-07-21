export interface SalesItem {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  helperName: string;
  quantity: number;
  actualPrice: number;
  regularPrice: number;
  discount: number;
  totalPrice: number;
  helperEarnings: number;
  orderDate: string;
  status: string;
  paymentStatus: string;
}

export interface SalesSummary {
  totalSales: number;
  totalDiscounts: number;
  totalHelperEarnings: number;
  totalOrders: number;
  averageOrderValue: number;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SalesFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  paymentStatus?: string;
} 