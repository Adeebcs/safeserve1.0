import { Offer, IOffer } from '../models/Offer';
import { Service } from '../models/Services';
import { calculateActualPrice } from '../utils/price';
import dbConnect from '../db';
import { Types } from 'mongoose';
import { IOfferRepository } from './interfaces';

export class OfferRepository implements IOfferRepository {
  private isValidObjectId(id: string): boolean {
    return Types.ObjectId.isValid(id);
  }

  private async updateServicePrices(serviceIds: string[], categoryIds: string[]) {
    try {
      // Filter out invalid IDs and convert valid ones to ObjectIds
      const validServiceIds = serviceIds.filter(id => this.isValidObjectId(id));
      const validCategoryIds = categoryIds.filter(id => this.isValidObjectId(id));

      const serviceObjectIds = validServiceIds.map(id => new Types.ObjectId(id));
      const categoryObjectIds = validCategoryIds.map(id => new Types.ObjectId(id));

      let services;
      if (serviceObjectIds.length === 0 && categoryObjectIds.length === 0) {
        // Global offer: update all services
        services = await Service.find();
      } else {
        services = await Service.find({
          $or: [
            ...(serviceObjectIds.length > 0 ? [{ _id: { $in: serviceObjectIds } }] : []),
            ...(categoryObjectIds.length > 0 ? [{ categoryId: { $in: categoryObjectIds } }] : [])
          ]
        });
      }

      // Get all valid offers
      const now = new Date();
      const offers = await Offer.find({
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      });

      // Update each service's actualPrice
      for (const service of services) {
        const matchingOffers = offers.filter(offer => {
          const matchesService = offer.service_ids.some((id: Types.ObjectId) => id.toString() === service._id.toString());
          const matchesCategory = offer.category_ids.some((id: Types.ObjectId) => id.toString() === service.categoryId.toString());
          return matchesService || matchesCategory;
        });

        const actualPrice = calculateActualPrice(service.regularPrice, matchingOffers);
        service.actualPrice = actualPrice;
        await service.save();
      }
    } catch (error) {
      console.error('Error updating service prices:', error);
      throw new Error('Failed to update service prices');
    }
  }

  async create(data: Partial<IOffer>) {
    try {
      await dbConnect();
      const offer = new Offer(data);
      const savedOffer = await offer.save();
      
      // Update affected services' prices
      await this.updateServicePrices(
        data.service_ids?.map((id: Types.ObjectId) => id.toString()) || [],
        data.category_ids?.map((id: Types.ObjectId) => id.toString()) || []
      );
      
      return savedOffer;
    } catch (error) {
      console.error('Error creating offer:', error);
      throw error;
    }
  }

  async getAll() {
    try {
      await dbConnect();
      return Offer.find()
        .populate('category_ids', 'name')
        .populate('service_ids', 'name')
        .populate('user_id', 'name')
        .sort({ created_at: -1 });
    } catch (error) {
      console.error('Error fetching offers:', error);
      throw error;
    }
  }

  async getById(id: string) {
    try {
      if (!this.isValidObjectId(id)) {
        throw new Error('Invalid offer ID');
      }
      await dbConnect();
      return Offer.findById(id)
        .populate('category_ids', 'name')
        .populate('service_ids', 'name')
        .populate('user_id', 'name');
    } catch (error) {
      console.error('Error fetching offer:', error);
      throw error;
    }
  }

  async updateById(id: string, data: Partial<IOffer>) {
    try {
      if (!this.isValidObjectId(id)) {
        throw new Error('Invalid offer ID');
      }
      await dbConnect();
      const oldOffer = await Offer.findById(id);
      if (!oldOffer) return null;

      const updatedOffer = await Offer.findByIdAndUpdate(id, { $set: data }, { new: true })
        .populate('category_ids', 'name')
        .populate('service_ids', 'name')
        .populate('user_id', 'name');

      if (updatedOffer) {
        // Get all affected service and category IDs (both old and new)
        const serviceIds = new Set([
          ...(oldOffer.service_ids || []).map((id: Types.ObjectId) => id.toString()),
          ...(data.service_ids || []).map((id: Types.ObjectId) => id.toString())
        ]);
        const categoryIds = new Set([
          ...(oldOffer.category_ids || []).map((id: Types.ObjectId) => id.toString()),
          ...(data.category_ids || []).map((id: Types.ObjectId) => id.toString())
        ]);

        // Update affected services' prices
        await this.updateServicePrices(
          Array.from(serviceIds),
          Array.from(categoryIds)
        );
      }

      return updatedOffer;
    } catch (error) {
      console.error('Error updating offer:', error);
      throw error;
    }
  }

  async deleteById(id: string) {
    try {
      if (!this.isValidObjectId(id)) {
        throw new Error('Invalid offer ID');
      }
      await dbConnect();
      const offer = await Offer.findById(id);
      if (!offer) return null;

      const serviceIds = offer.service_ids.map((id: Types.ObjectId) => id.toString());
      const categoryIds = offer.category_ids.map((id: Types.ObjectId) => id.toString());

      await offer.deleteOne();

      // Update affected services' prices
      await this.updateServicePrices(serviceIds, categoryIds);

      return offer;
    } catch (error) {
      console.error('Error deleting offer:', error);
      throw error;
    }
  }

  // Base repository methods
  async findById(id: string) {
    return this.getById(id);
  }

  async findAll() {
    return this.getAll();
  }

  async update(id: string, data: Partial<IOffer>) {
    return this.updateById(id, data);
  }

  async delete(id: string) {
    return this.deleteById(id);
  }
} 