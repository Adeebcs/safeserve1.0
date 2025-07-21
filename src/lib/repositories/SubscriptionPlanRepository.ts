import { SubscriptionPlan, ISubscriptionPlan } from '../models/SubscriptionPlan';
import dbConnect from '../db';
import { ISubscriptionPlanRepository } from './interfaces';

export class SubscriptionPlanRepository implements ISubscriptionPlanRepository {
  async create(data: Partial<ISubscriptionPlan>) {
    await dbConnect();
    const plan = new SubscriptionPlan(data);
    return plan.save();
  }

  async getAll() {
    await dbConnect();
    return SubscriptionPlan.find().sort({ created_at: -1 });
  }

  async getById(id: string) {
    await dbConnect();
    return SubscriptionPlan.findById(id);
  }

  async updateById(id: string, data: Partial<ISubscriptionPlan>) {
    await dbConnect();
    return SubscriptionPlan.findByIdAndUpdate(id, { $set: data }, { new: true });
  }

  async deleteById(id: string) {
    await dbConnect();
    return SubscriptionPlan.findByIdAndDelete(id);
  }

  // Base repository methods
  async findById(id: string) {
    return this.getById(id);
  }

  async findAll() {
    return this.getAll();
  }

  async update(id: string, data: Partial<ISubscriptionPlan>) {
    return this.updateById(id, data);
  }

  async delete(id: string) {
    return this.deleteById(id);
  }
} 