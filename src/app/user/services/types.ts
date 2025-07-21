export interface Service {
  _id: string;
  name: string;
  description: string;
  unit: string;
  regularPrice: number;
  actualPrice?: number | null;
  categoryId: {
    _id: string;
    name: string;
    description?: string;
    icon?: string;
  };
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  icon?: string;
  isDeleted: boolean;
}

export interface ServiceDetail {
  _id: string;
  name: string;
  description: string;
  regularPrice: number;
  actualPrice?: number | null;
  unit: string;
  category: string;
  image: string;
  rating: number;
  totalRatings: number;
}

export interface Helper {
  _id: string;
  name: string;
  rating: number;
  availability: {
    date: string;
    timeSlots: string[];
  }[];
}

export interface TimeSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
}

export interface Review {
  _id: string;
  userId: {
    _id: string;
    name: string;
  };
  helperId: {
    _id: string;
    name: string;
  };
  rating: number;
  review: string;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 