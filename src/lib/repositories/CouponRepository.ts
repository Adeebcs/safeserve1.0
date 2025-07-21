import { Coupon, ICoupon } from '../models/Coupon';
import { ICouponRepository } from './interfaces';

export class CouponRepository implements ICouponRepository {
  async create(data: Partial<ICoupon>) {
    const coupon = new Coupon(data);
    return coupon.save();
  }

  async getAll() {
    return Coupon.find()
      .sort({ created_at: -1 });
  }

  async getById(id: string) {
    return Coupon.findById(id);
  }

  async updateById(id: string, data: Partial<ICoupon>) {
    return Coupon.findByIdAndUpdate(id, { $set: data }, { new: true });
  }

  async deleteById(id: string) {
    return Coupon.findByIdAndDelete(id);
  }

  // Base repository methods
  async findById(id: string) {
    return this.getById(id);
  }

  async findAll() {
    return this.getAll();
  }

  async update(id: string, data: Partial<ICoupon>) {
    return this.updateById(id, data);
  }

  async delete(id: string) {
    return this.deleteById(id);
  }
} 