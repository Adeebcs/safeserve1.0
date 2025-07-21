import { Address, IAddress } from '../models/Address';
import mongoose from 'mongoose';
import { IAddressRepository } from './interfaces';

export class AddressRepository implements IAddressRepository {
  async findAllByUserId(userId: string) {
    return Address.find({ userId: new mongoose.Types.ObjectId(userId) })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
  }

  async findById(id: string) {
    return Address.findById(id).lean();
  }

  async create(addressData: Partial<IAddress>) {
    const address = new Address(addressData);
    return address.save();
  }

  async update(id: string, addressData: Partial<IAddress>) {
    return Address.findByIdAndUpdate(
      id,
      { $set: addressData },
      { new: true }
    ).lean();
  }

  async delete(id: string) {
    return Address.findByIdAndDelete(id).lean();
  }

  async setDefault(userId: string, addressId: string) {
    await Address.updateMany(
      { userId: new mongoose.Types.ObjectId(userId) },
      { isDefault: false }
    );

    return Address.findByIdAndUpdate(
      addressId,
      { isDefault: true },
      { new: true }
    ).lean();
  }
} 