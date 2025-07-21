export interface OrderItem {
  service: {
    name: string;
    unit: string;
  };
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
  };
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    phoneNumber: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
} 