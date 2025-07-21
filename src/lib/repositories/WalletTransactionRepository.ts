import { WalletTransaction, IWalletTransaction } from '../models/WalletTransaction';
import mongoose from 'mongoose';
import { IWalletTransactionRepository } from './interfaces';

export class WalletTransactionRepository implements IWalletTransactionRepository {
  async findAll() {
    return WalletTransaction.find()
      .sort({ createdAt: -1 })
      .lean();
  }

  async findById(id: string) {
    return WalletTransaction.findById(id).lean();
  }

  async update(id: string, updateData: any) {
    return WalletTransaction.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).lean();
  }

  async delete(id: string) {
    return WalletTransaction.findByIdAndDelete(id).lean();
  }

  async create(transactionData: Partial<IWalletTransaction>) {
    const transaction = new WalletTransaction(transactionData);
    return transaction.save();
  }

  async findByUserId(userId: string, page = 1, limit = 10) {
    return WalletTransaction.find({ userId: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
  }

  async countByUserId(userId: string) {
    return WalletTransaction.countDocuments({ userId: new mongoose.Types.ObjectId(userId) });
  }

  async findOne(query: any) {
    return WalletTransaction.findOne(query).lean();
  }
} 