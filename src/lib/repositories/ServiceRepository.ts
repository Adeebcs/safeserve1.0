import { Service, IService } from '../models/Services';
import { Category } from '../models/Category';
import { Offer, IOffer } from '../models/Offer';
import { calculateActualPrice } from '../utils/price';
import dbConnect from '../db';
import { Types } from 'mongoose';
import { IServiceRepository } from './interfaces';

interface ServiceWithPrice extends Omit<IService, 'actualPrice'> {
  actualPrice?: number | null;
}

export class ServiceRepository implements IServiceRepository {
  async findAll(): Promise<ServiceWithPrice[]> {
    try {
      console.log('Starting findAll...');
      
      try {
        await dbConnect();
        console.log('Database connected successfully');
      } catch (dbError) {
        console.error('Database connection error:', dbError);
        throw dbError;
      }

      // Fetch services
      let services;
      try {
        services = await Service.find({ isDeleted: false }).populate('categoryId');
        console.log('Found services:', {
          count: services.length,
          firstService: services[0] ? {
            id: services[0]._id.toString(),
            name: services[0].name,
            categoryId: services[0].categoryId?._id.toString()
          } : null
        });
      } catch (serviceError) {
        console.error('Error fetching services:', serviceError);
        throw serviceError;
      }

 
      const now = new Date();
      console.log('Current date for offer validation:', {
        iso: now.toISOString(),
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate()
      });

    
      let offers;
      try {
        const offerQuery = {
          valid_from: { $lte: now },
          valid_until: { $gte: now }
        };
       
        
        offers = await Offer.find(offerQuery).lean();
     
      } catch (offerError) {
        console.error('Error fetching offers:', offerError);
        throw offerError;
      }

      // Process offers
      const typedOffers = offers.map((offer: any) => ({
        ...offer,
        _id: offer._id.toString(),
          name: offer.name,
        user_id: offer.user_id,
        discount_type: offer.discount_type,
        discount_value: offer.discount_value,
        valid_from: offer.valid_from,
        valid_until: offer.valid_until,
        created_at: offer.created_at,
        service_ids: offer.service_ids.map((id: Types.ObjectId) => id.toString()),
        category_ids: offer.category_ids.map((id: Types.ObjectId) => id.toString())
      })) as unknown as IOffer[];

     
      return Promise.all(services.map(async service => {
        const serviceId = service._id.toString();
        const categoryId = service.categoryId?._id.toString();
        
     

        const matchingOffers = typedOffers.filter(offer => {
          const matchesService = offer.service_ids.includes(serviceId);
          const matchesCategory = offer.category_ids.includes(categoryId);
          
          return matchesService || matchesCategory;
        });
        const actualPrice = calculateActualPrice(service.regularPrice, matchingOffers);
        // Update DB if price has changed
        if (service.actualPrice !== actualPrice) {
          service.actualPrice = actualPrice;
          await service.save();
        }
        return {
          ...service.toObject(),
          actualPrice
        };
      }));
    } catch (error) {
      console.error('Error in findAll:', error);
      throw error;
    }
  }

  async findById(id: string) {
    await dbConnect();
    const service = await Service.findById(id)
      .populate('categoryId', 'name description icon')
      .lean() as unknown as IService;

    if (!service) return null;

    // Get valid offers for this service
    const offers = await Offer.find({
      valid_from: { $lte: new Date() },
      valid_until: { $gte: new Date() },
      $or: [
        { service_ids: service._id },
        { category_ids: service.categoryId._id }
      ]
    }).lean();

    const actualPrice = calculateActualPrice(service.regularPrice, offers as unknown as IOffer[]);

    return {
      ...service,
      actualPrice
    } as unknown as ServiceWithPrice;
  }
 

  async create(serviceData: any) {
    await dbConnect();
    const service = new Service(serviceData);
    return service.save();
  }

  async update(id: string, updateData: any) {
    await dbConnect();
    return Service.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
  }

  async delete(id: string) {
    await dbConnect();
    return Service.findByIdAndDelete(id);
  }

  async updateAll(updateData: any) {
    await dbConnect();
    return Service.updateMany({}, { $set: updateData });
  }

  async findByCategory(categoryId: string) {
    await dbConnect();
    return Service.find({ 
      categoryId,
      isDeleted: false 
    })
    .populate('categoryId', 'name description icon')
    .lean();
  }

  async findByNameAndCategory(name: string, categoryId: string, excludeId?: string) {
    await dbConnect();
    
    console.log('Checking for duplicate service:', { name, categoryId, excludeId });
    
    const query: any = {
      name: new RegExp(`^${name}$`, 'i'), // case-insensitive exact match
      categoryId: new Types.ObjectId(categoryId), // Ensure proper ObjectId casting
      isDeleted: false,
    };
    
    if (excludeId) {
      query._id = { $ne: new Types.ObjectId(excludeId) };
    }
    
    console.log('Query:', JSON.stringify(query, null, 2));
    
    const result = await Service.findOne(query).lean();
    console.log('Duplicate found?', result);
    
    return result;
  }
} 