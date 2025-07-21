export interface OrderItem {
  serviceId: {
    name: string;
    unit: string;
  };
  helperId: {
    name: string;
  };
  quantity: number;
  price: number;
  date: string;
  timeSlot: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
} 