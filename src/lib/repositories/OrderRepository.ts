import { Order, IOrder } from '../models/Order';
import { Service } from '../models/Services';
import { Types } from 'mongoose';
import dbConnect from '../db';
import { IOrderRepository } from './interfaces';

export class OrderRepository implements IOrderRepository {
  async findAll(userId?: string, skip: number = 0, limit: number = 10, search?: string) {
    await dbConnect();
    let query: any = userId ? { userId } : {};
    
    // Add search functionality
    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      const searchTerm = search.trim();
      
      // First, find helpers that match the search term
      const { User } = await import('../models/User');
      const matchingHelpers = await User.find({
        role: 'helper',
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id').lean();
      
      const helperIds = matchingHelpers.map(h => h._id);
      
      // Also find services that match the search term
      const { Service } = await import('../models/Services');
      const matchingServices = await Service.find({
        name: searchRegex
      }).select('_id').lean();
      
      const serviceIds = matchingServices.map(s => s._id);
      
      // Also find users (customers) that match the search term
      const matchingUsers = await User.find({
        role: 'user',
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id').lean();
      
      const userIds = matchingUsers.map(u => u._id);
      
      query.$or = [
        { $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: searchTerm, options: "i" } } }, // Order number (last 6 chars of _id)
        { userId: { $in: userIds } }, // Customer matches
        { 'items.serviceId': { $in: serviceIds } }, // Service matches
        { 'items.helperId': { $in: helperIds } } // Helper matches
      ];
    }
    
    return Order.find(query)
      .populate('userId', 'name email')
      .populate({
        path: 'items.serviceId',
        model: 'Service',
        select: 'name unit'
      })
      .populate('items.helperId', 'name email')
      .select('_id items totalAmount status createdAt address paymentMethod paymentStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async count(userId?: string, search?: string) {
    await dbConnect();
    let query: any = userId ? { userId } : {};
    
    // Add search functionality
    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      const searchTerm = search.trim();
      
      // First, find helpers that match the search term
      const { User } = await import('../models/User');
      const matchingHelpers = await User.find({
        role: 'helper',
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id').lean();
      
      const helperIds = matchingHelpers.map(h => h._id);
      
      // Also find services that match the search term
      const { Service } = await import('../models/Services');
      const matchingServices = await Service.find({
        name: searchRegex
      }).select('_id').lean();
      
      const serviceIds = matchingServices.map(s => s._id);
      
      // Also find users (customers) that match the search term
      const matchingUsers = await User.find({
        role: 'user',
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).select('_id').lean();
      
      const userIds = matchingUsers.map(u => u._id);
      
      query.$or = [
        { $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: searchTerm, options: "i" } } }, // Order number (last 6 chars of _id)
        { userId: { $in: userIds } }, // Customer matches
        { 'items.serviceId': { $in: serviceIds } }, // Service matches
        { 'items.helperId': { $in: helperIds } } // Helper matches
      ];
    }
    
    return Order.countDocuments(query);
  }

  async findById(id: string) {
    await dbConnect();
    return Order.findById(id)
      .populate('userId', 'name email')
      .populate({
        path: 'items.serviceId',
        model: 'Service',
        select: 'name unit'
      })
      .populate('items.helperId', 'name email')
      .lean();
  }

  async findByHelperId(helperId: string) {
    await dbConnect();
    return Order.find({
      'items.helperId': helperId
    })
    .populate('userId', 'name email')
    .populate('items.serviceId', 'name unit')
    .select('_id items totalAmount status createdAt address paymentMethod paymentStatus')
    .sort({ createdAt: -1 })
    .lean();
  }

  async create(orderData: Partial<IOrder>) {
    await dbConnect();
    const order = new Order(orderData);
    return order.save();
  }

  async update(id: string, updateData: Partial<IOrder>) {
    await dbConnect();
    return Order.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async delete(id: string) {
    await dbConnect();
    return Order.findByIdAndDelete(id);
  }
} 