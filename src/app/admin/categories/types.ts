export interface Category {
  _id: string;
  name: string;
  description?: string;
  isDeleted: boolean;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 