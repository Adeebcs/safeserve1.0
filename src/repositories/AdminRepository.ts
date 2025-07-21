import Admin, { IAdmin } from '@/models/Admin';
import connectToDatabase from '@/lib/db';

export class AdminRepository {
  async createAdmin(adminData: Partial<IAdmin>): Promise<IAdmin> {
    try {
      await connectToDatabase();
      console.log('Creating new admin:', adminData.email);
      
      const admin = new Admin(adminData);
      const savedAdmin = await admin.save();
      
      console.log('Admin created successfully:', savedAdmin.email);
      return savedAdmin;
    } catch (error: any) {
      console.error('Error creating admin:', error.message);
      throw new Error('Failed to create admin');
    }
  }

  async findByEmail(email: string): Promise<IAdmin | null> {
    try {
      await connectToDatabase();
      console.log('Finding admin by email:', email);
      
      const admin = await Admin.findOne({ email });
      if (!admin) {
        console.log('Admin not found by email:', email);
      } else {
        console.log('Admin found by email:', email);
      }
      
      return admin;
    } catch (error: any) {
      console.error('Error finding admin by email:', error.message);
      throw new Error('Failed to find admin');
    }
  }

  async findById(id: string): Promise<IAdmin | null> {
    try {
      await connectToDatabase();
      console.log('Finding admin by ID:', id);
      
      const admin = await Admin.findById(id);
      if (!admin) {
        console.log('Admin not found by ID:', id);
      } else {
        console.log('Admin found by ID:', id);
      }
      
      return admin;
    } catch (error: any) {
      console.error('Error finding admin by ID:', error.message);
      throw new Error('Failed to find admin');
    }
  }

  async updateAdmin(id: string, updateData: any): Promise<IAdmin | null> {
    try {
      await connectToDatabase();
      console.log('Updating admin:', id);
      
      const updatedAdmin = await Admin.findByIdAndUpdate(id, updateData, { new: true });
      if (!updatedAdmin) {
        console.log('Admin not found for update:', id);
      } else {
        console.log('Admin updated successfully:', id);
      }
      
      return updatedAdmin;
    } catch (error: any) {
      console.error('Error updating admin:', error.message);
      throw new Error('Failed to update admin');
    }
  }
} 