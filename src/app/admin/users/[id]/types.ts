export interface Address {
  houseFlatName: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: Address;
  isBlocked: boolean;
  createdAt: string;
} 