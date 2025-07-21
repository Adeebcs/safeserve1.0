import { IContactMessage } from '@/lib/models/ContactMessage';
import { ContactMessageRepository, IContactMessageRepository } from '@/repositories/ContactMessageRepository';

export interface IContactMessageService {
  postMessage(data: Partial<IContactMessage>): Promise<IContactMessage>;
  getMessageById(id: string): Promise<IContactMessage | null>;
  getAllMessages(): Promise<IContactMessage[]>;
  getMessagesWithFilters(filters: {
    page: number;
    limit: number;
    search?: string;
    type?: string;
    status?: string;
  }): Promise<{
    messages: IContactMessage[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;
  updateMessageStatus(id: string, status: string): Promise<IContactMessage | null>;
}

export class ContactMessageService implements IContactMessageService {
  private repo: IContactMessageRepository;

  constructor() {
    this.repo = new ContactMessageRepository();
  }

  async postMessage(data: Partial<IContactMessage>): Promise<IContactMessage> {
    // Basic validation
    if (!data.firstName || !data.lastName || !data.mobile || !data.email || !data.type || !data.message) {
      throw new Error('Missing required fields');
    }
    if (!['enquiry', 'feedback', 'complaint'].includes(data.type)) {
      throw new Error('Invalid message type');
    }
    return this.repo.create({ ...data, status: 'posted' });
  }

  async getMessageById(id: string): Promise<IContactMessage | null> {
    return this.repo.findById(id);
  }

  async getAllMessages(): Promise<IContactMessage[]> {
    return this.repo.findAll();
  }

  async getMessagesWithFilters(filters: {
    page: number;
    limit: number;
    search?: string;
    type?: string;
    status?: string;
  }): Promise<{
    messages: IContactMessage[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    return this.repo.findWithFilters(filters);
  }

  async updateMessageStatus(id: string, status: string): Promise<IContactMessage | null> {
    if (!['posted', 'read', 'responded'].includes(status)) {
      throw new Error('Invalid status');
    }
    return this.repo.updateStatus(id, status);
  }
} 