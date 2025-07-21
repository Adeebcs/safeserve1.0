export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  type: 'enquiry' | 'feedback' | 'complaint';
  status: 'posted' | 'read' | 'responded';
  createdAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} 