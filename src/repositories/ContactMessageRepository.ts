import ContactMessage, { IContactMessage } from '@/lib/models/ContactMessage';
import connectToDatabase from '@/lib/db';

export interface IContactMessageRepository {
  create(data: Partial<IContactMessage>): Promise<IContactMessage>;
  findById(id: string): Promise<IContactMessage | null>;
  findAll(): Promise<IContactMessage[]>;
  findWithFilters(filters: {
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
  updateStatus(id: string, status: string): Promise<IContactMessage | null>;
}

export class ContactMessageRepository implements IContactMessageRepository {
  async create(data: Partial<IContactMessage>): Promise<IContactMessage> {
    await connectToDatabase();
    const message = new ContactMessage(data);
    return await message.save();
  }

  async findById(id: string): Promise<IContactMessage | null> {
    await connectToDatabase();
    return ContactMessage.findById(id);
  }

  async findAll(): Promise<IContactMessage[]> {
    await connectToDatabase();
    return ContactMessage.find().sort({ createdAt: -1 });
  }

  async findWithFilters(filters: {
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
    await connectToDatabase();
    
    const { page, limit, search, type, status } = filters;
    const skip = (page - 1) * limit;
    
    // Build query
    const query: any = {};
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (type) {
      query.type = type;
    }
    
    if (status) {
      query.status = status;
    }
    
    // Get total count
    const total = await ContactMessage.countDocuments(query);
    
    // Get messages with pagination
    const messages = await ContactMessage.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalPages = Math.ceil(total / limit);
    
    return {
      messages,
      pagination: {
        total,
        page,
        limit,
        totalPages
      }
    };
  }

  async updateStatus(id: string, status: string): Promise<IContactMessage | null> {
    await connectToDatabase();
    return ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
  }
} 