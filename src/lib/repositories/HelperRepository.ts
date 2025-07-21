import { User } from '../models/User';
import dbConnect from '../db';
import { IHelperRepository } from './interfaces';

export class HelperRepository implements IHelperRepository {
  async findAll() {
    await dbConnect();
    return User.find({ role: 'helper' })
      .select('-password')
      .lean();
  }

  async findAvailable() {
    await dbConnect();
    return User.find({ 
      role: 'helper',
      isBlocked: false,
      isDeleted: false
    })
      .select('-password')
      .lean();
  }

  async findById(id: string) {
    await dbConnect();
    return User.findOne({ _id: id, role: 'helper' })
      .select('-password')
      .lean();
  }

  async create(helperData: any) {
    await dbConnect();
    const helper = new User({
      ...helperData,
      role: 'helper'
    });
    return helper.save();
  }

  async update(id: string, updateData: any) {
    await dbConnect();
    return User.findOneAndUpdate(
      { _id: id, role: 'helper' },
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');
  }

  async delete(id: string) {
    await dbConnect();
    return User.findOneAndDelete({ _id: id, role: 'helper' });
  }

  async findByEmail(email: string) {
    await dbConnect();
    return User.findOne({ email, role: 'helper' })
      .select('-password')
      .lean();
  }
} 