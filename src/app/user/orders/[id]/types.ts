export interface OrderItem {
  serviceId: {
    _id: string;
    name: string;
    unit: string;
  };
  helperId: {
    _id: string;
    name: string;
    rating: number;
  };
  quantity: number;
  price: number;
  date: string;
  timeSlot: string;
}

export interface Order {
  _id: string;
  items: Array<{
    serviceId: {
      _id: string;
      name: string;
      regularPrice: number;
    };
    helperId: {
      _id: string;
      name: string;
    };
    quantity: number;
    price: number;
    date: string;
    timeSlot: string;
  }>;
  totalAmount: number;
  status: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    phoneNumber?: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  paymentDetails?: {
    razorpayOrderId?: string;
    paymentId?: string;
  };
}

export interface SubscriptionPlan {
  _id: string;
  name: string;
  chat_feature: boolean;
  video_call_feature: boolean;
  helper_replacement: boolean;
}

export interface Helper {
  _id: string;
  name: string;
  rating: number;
} 