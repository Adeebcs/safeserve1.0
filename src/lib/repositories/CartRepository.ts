import { Cart } from '../models/Cart';
import dbConnect from '../db';
import { ICartRepository } from './interfaces';

export class CartRepository implements ICartRepository {
  async findByUserId(userId: string) {
    await dbConnect();
    return Cart.find({ userId })
      .populate('serviceId')
      .populate('helperId', 'name rating')
      .lean();
  }

  async findById(id: string) {
    await dbConnect();
    return Cart.findById(id)
      .populate('serviceId')
      .populate('helperId', 'name rating')
      .lean();
  }

  async create(cartData: any) {
    await dbConnect();
    const cart = new Cart(cartData);
    return cart.save();
  }

  async update(id: string, updateData: any) {
    await dbConnect();
    return Cart.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async delete(id: string) {
    await dbConnect();
    return Cart.findByIdAndDelete(id);
  }

  async deleteByUserId(userId: string) {
    await dbConnect();
    return Cart.deleteMany({ userId });
  }
} 