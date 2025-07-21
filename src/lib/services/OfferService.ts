import { OfferRepository } from '@/lib/repositories/OfferRepository';
import { ServiceRepository } from '@/lib/repositories/ServiceRepository';
import { IOfferRepository, IServiceRepository } from '@/lib/repositories/interfaces';
import { Offer, IOffer } from '@/lib/models/Offer';
import { Service } from '@/lib/models/Services';
import { Category } from '@/lib/models/Category';
import { User } from '@/lib/models/User';
import { calculateActualPrice } from '@/lib/utils/price';
import { Types } from 'mongoose';

// DTOs
export interface CreateOfferDTO {
  name: string;
  categoryIds?: string[];
  serviceIds?: string[];
  userId?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  validFrom: Date;
  validUntil: Date;
}

export interface UpdateOfferDTO {
  offerId: string;
  offerData: Partial<CreateOfferDTO>;
}

export interface GetOffersDTO {
  page?: number;
  limit?: number;
  search?: string;
  discountType?: 'percentage' | 'fixed';
  isActive?: boolean;
  categoryId?: string;
  serviceId?: string;
  userId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetOfferDTO {
  offerId: string;
}

export interface DeleteOfferDTO {
  offerId: string;
}

export interface GetActiveOffersDTO {
  serviceIds?: string[];
  categoryIds?: string[];
  userId?: string;
}

export interface ValidateOfferDTO {
  offerId: string;
  serviceId?: string;
  categoryId?: string;
  userId?: string;
}

export interface CalculateOfferPriceDTO {
  regularPrice: number;
  serviceId?: string;
  categoryId?: string;
  userId?: string;
}

export interface GetOfferStatsDTO {
  offerId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface BulkUpdateServicePricesDTO {
  serviceIds?: string[];
  categoryIds?: string[];
}

export interface OfferValidationDTO {
  name?: string;
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  validFrom?: Date;
  validUntil?: Date;
  serviceIds?: string[];
  categoryIds?: string[];
}

// Result types
export interface OfferResult {
  success: boolean;
  offer?: any;
  error?: string;
}

export interface OffersResult {
  success: boolean;
  offers?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface ActiveOffersResult {
  success: boolean;
  offers?: any[];
  error?: string;
}

export interface PriceCalculationResult {
  success: boolean;
  actualPrice?: number;
  discountAmount?: number;
  appliedOffers?: any[];
  error?: string;
}

export interface OfferStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface ServicePriceUpdateResult {
  success: boolean;
  updatedServices?: number;
  error?: string;
}

// Service interface
export interface IOfferService {
  // CRUD Operations
  createOffer(data: CreateOfferDTO): Promise<OfferResult>;
  getOffers(data: GetOffersDTO): Promise<OffersResult>;
  getOffer(data: GetOfferDTO): Promise<OfferResult>;
  updateOffer(data: UpdateOfferDTO): Promise<OfferResult>;
  deleteOffer(data: DeleteOfferDTO): Promise<OfferResult>;

  // Active Offers
  getActiveOffers(data: GetActiveOffersDTO): Promise<ActiveOffersResult>;
  getActiveOffersForService(serviceId: string): Promise<ActiveOffersResult>;
  getActiveOffersForCategory(categoryId: string): Promise<ActiveOffersResult>;
  getActiveOffersForUser(userId: string): Promise<ActiveOffersResult>;

  // Price Calculations
  calculateOfferPrice(data: CalculateOfferPriceDTO): Promise<PriceCalculationResult>;
  calculateActualPriceForService(serviceId: string): Promise<PriceCalculationResult>;
  calculateActualPriceForCategory(categoryId: string): Promise<PriceCalculationResult>;

  // Service Price Updates
  updateServicePrices(data: BulkUpdateServicePricesDTO): Promise<ServicePriceUpdateResult>;
  updatePricesForService(serviceId: string): Promise<ServicePriceUpdateResult>;
  updatePricesForCategory(categoryId: string): Promise<ServicePriceUpdateResult>;
  updateAllServicePrices(): Promise<ServicePriceUpdateResult>;

  // Validation
  validateOffer(data: ValidateOfferDTO): Promise<ValidationResult>;
  validateOfferData(data: OfferValidationDTO): Promise<ValidationResult>;
  checkOfferConflicts(data: Partial<CreateOfferDTO>, excludeId?: string): Promise<ValidationResult>;

  // Statistics
  getOfferStats(data: GetOfferStatsDTO): Promise<OfferStatsResult>;
  getOffersStats(): Promise<OfferStatsResult>;

  // Utilities
  formatOfferForResponse(offer: any): any;
  sanitizeOfferData(data: any): any;
  getOfferById(offerId: string): Promise<any>;
  isOfferActive(offerId: string): Promise<boolean>;
  getOffersByDateRange(startDate: Date, endDate: Date): Promise<any[]>;
}

// Service implementation
export class OfferService implements IOfferService {
  private offerRepository: IOfferRepository;
  private serviceRepository: IServiceRepository;

  constructor(
    offerRepository?: IOfferRepository,
    serviceRepository?: IServiceRepository
  ) {
    this.offerRepository = offerRepository || new OfferRepository();
    this.serviceRepository = serviceRepository || new ServiceRepository();
  }

  // CRUD Operations
  async createOffer(data: CreateOfferDTO): Promise<OfferResult> {
    try {
      // Validate offer data
      const validation = await this.validateOfferData(data);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid offer data'
        };
      }

      // Prevent duplicate offer names (case-insensitive)
      const existing = await Offer.findOne({ name: { $regex: `^${data.name}$`, $options: 'i' } });
      if (existing) {
        return {
          success: false,
          error: 'An offer with this name already exists.'
        };
      }

      // Prepare offer data
      const offerData: Partial<IOffer> = {
        name: data.name,
        discount_type: data.discountType,
        discount_value: data.discountValue,
        valid_from: data.validFrom,
        valid_until: data.validUntil
      };

      if (data.categoryIds && data.categoryIds.length > 0) {
        offerData.category_ids = data.categoryIds.map(id => new Types.ObjectId(id));
      }

      if (data.serviceIds && data.serviceIds.length > 0) {
        offerData.service_ids = data.serviceIds.map(id => new Types.ObjectId(id));
      }

      if (data.userId) {
        offerData.user_id = new Types.ObjectId(data.userId);
      }

      // Create offer
      const offer = await this.offerRepository.create(offerData);
      const formattedOffer = this.formatOfferForResponse(offer);

      return { success: true, offer: formattedOffer };
    } catch (error) {
      console.error('Error creating offer:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create offer'
      };
    }
  }

  async getOffers(data: GetOffersDTO): Promise<OffersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      // Build query
      let query: any = {};

      if (data.search) {
        query.name = { $regex: data.search, $options: 'i' };
      }

      if (data.discountType) {
        query.discount_type = data.discountType;
      }

      if (data.categoryId) {
        query.category_ids = new Types.ObjectId(data.categoryId);
      }

      if (data.serviceId) {
        query.service_ids = new Types.ObjectId(data.serviceId);
      }

      if (data.userId) {
        query.user_id = new Types.ObjectId(data.userId);
      }

      // Handle active/inactive filter
      if (data.isActive !== undefined) {
        const now = new Date();
        if (data.isActive) {
          query.$and = [
            { valid_from: { $lte: now } },
            { valid_until: { $gte: now } }
          ];
        } else {
          query.$or = [
            { valid_from: { $gt: now } },
            { valid_until: { $lt: now } }
          ];
        }
      }

      // Build sort
      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.created_at = -1; // Default sort by creation date
      }

      // Get offers and count
      const [offers, total] = await Promise.all([
        Offer.find(query)
          .populate('category_ids', 'name')
          .populate('service_ids', 'name')
          .populate('user_id', 'name')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        Offer.countDocuments(query)
      ]);

      // Format offers
      const formattedOffers = offers.map(offer => this.formatOfferForResponse(offer));

      return {
        success: true,
        offers: formattedOffers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting offers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get offers'
      };
    }
  }

  async getOffer(data: GetOfferDTO): Promise<OfferResult> {
    try {
      const offer = await this.offerRepository.getById(data.offerId);
      
      if (!offer) {
        return { success: false, error: 'Offer not found' };
      }

      const formattedOffer = this.formatOfferForResponse(offer);
      return { success: true, offer: formattedOffer };
    } catch (error) {
      console.error('Error getting offer:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get offer'
      };
    }
  }

  async updateOffer(data: UpdateOfferDTO): Promise<OfferResult> {
    try {
      // Validate offer data
      if (data.offerData) {
        const validation = await this.validateOfferData(data.offerData);
        if (!validation.valid) {
          return { 
            success: false, 
            error: validation.errors?.join(', ') || 'Invalid offer data'
          };
        }

        // Check for conflicts (excluding current offer)
        const conflictCheck = await this.checkOfferConflicts(data.offerData as CreateOfferDTO, data.offerId);
        if (!conflictCheck.valid) {
          return { 
            success: false, 
            error: conflictCheck.errors?.join(', ') || 'Offer conflicts detected'
          };
        }

        // Prevent duplicate offer names (case-insensitive) when updating name
        if (data.offerData && data.offerData.name !== undefined) {
          const existing = await Offer.findOne({
            name: { $regex: `^${data.offerData.name}$`, $options: 'i' },
            _id: { $ne: data.offerId }
          });
          if (existing) {
            return {
              success: false,
              error: 'An offer with this name already exists.'
            };
          }
        }
      }

      // Prepare update data
      const updateData: Partial<IOffer> = {};
      
      if (data.offerData.name !== undefined) updateData.name = data.offerData.name;
      if (data.offerData.discountType !== undefined) updateData.discount_type = data.offerData.discountType;
      if (data.offerData.discountValue !== undefined) updateData.discount_value = data.offerData.discountValue;
      if (data.offerData.validFrom !== undefined) updateData.valid_from = data.offerData.validFrom;
      if (data.offerData.validUntil !== undefined) updateData.valid_until = data.offerData.validUntil;

      if (data.offerData.categoryIds !== undefined) {
        updateData.category_ids = data.offerData.categoryIds.map(id => new Types.ObjectId(id));
      }

      if (data.offerData.serviceIds !== undefined) {
        updateData.service_ids = data.offerData.serviceIds.map(id => new Types.ObjectId(id));
      }

      if (data.offerData.userId !== undefined) {
        updateData.user_id = data.offerData.userId ? new Types.ObjectId(data.offerData.userId) : null;
      }

      // Update offer
      const offer = await this.offerRepository.updateById(data.offerId, updateData);
      
      if (!offer) {
        return { success: false, error: 'Offer not found' };
      }

      const formattedOffer = this.formatOfferForResponse(offer);
      return { success: true, offer: formattedOffer };
    } catch (error) {
      console.error('Error updating offer:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update offer'
      };
    }
  }

  async deleteOffer(data: DeleteOfferDTO): Promise<OfferResult> {
    try {
      const offer = await this.offerRepository.deleteById(data.offerId);
      
      if (!offer) {
        return { success: false, error: 'Offer not found' };
      }

      const formattedOffer = this.formatOfferForResponse(offer);
      return { success: true, offer: formattedOffer };
    } catch (error) {
      console.error('Error deleting offer:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete offer'
      };
    }
  }

  // Active Offers
  async getActiveOffers(data: GetActiveOffersDTO): Promise<ActiveOffersResult> {
    try {
      const now = new Date();
      let query: any = {
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      };

      if (data.serviceIds && data.serviceIds.length > 0) {
        query.service_ids = { $in: data.serviceIds.map(id => new Types.ObjectId(id)) };
      }

      if (data.categoryIds && data.categoryIds.length > 0) {
        query.category_ids = { $in: data.categoryIds.map(id => new Types.ObjectId(id)) };
      }

      if (data.userId) {
        query.$or = [
          { user_id: new Types.ObjectId(data.userId) },
          { user_id: null }
        ];
      }

      const offers = await Offer.find(query)
        .populate('category_ids', 'name')
        .populate('service_ids', 'name')
        .populate('user_id', 'name')
        .sort({ discount_value: -1 })
        .lean();

      const formattedOffers = offers.map(offer => this.formatOfferForResponse(offer));

      return {
        success: true,
        offers: formattedOffers
      };
    } catch (error) {
      console.error('Error getting active offers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get active offers'
      };
    }
  }

  async getActiveOffersForService(serviceId: string): Promise<ActiveOffersResult> {
    return this.getActiveOffers({ serviceIds: [serviceId] });
  }

  async getActiveOffersForCategory(categoryId: string): Promise<ActiveOffersResult> {
    return this.getActiveOffers({ categoryIds: [categoryId] });
  }

  async getActiveOffersForUser(userId: string): Promise<ActiveOffersResult> {
    return this.getActiveOffers({ userId });
  }

  // Price Calculations
  async calculateOfferPrice(data: CalculateOfferPriceDTO): Promise<PriceCalculationResult> {
    try {
      const now = new Date();
      let query: any = {
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      };

      if (data.serviceId) {
        query.service_ids = new Types.ObjectId(data.serviceId);
      }

      if (data.categoryId) {
        query.category_ids = new Types.ObjectId(data.categoryId);
      }

      if (data.userId) {
        query.$or = [
          { user_id: new Types.ObjectId(data.userId) },
          { user_id: null }
        ];
      }

      const offers = await Offer.find(query).lean();

      if (offers.length === 0) {
        return {
          success: true,
          actualPrice: data.regularPrice,
          discountAmount: 0,
          appliedOffers: []
        };
      }

      const actualPrice = calculateActualPrice(data.regularPrice, offers as any[]);
      const discountAmount = data.regularPrice - (actualPrice || data.regularPrice);

      const appliedOffers = offers.map(offer => ({
        id: offer._id,
        name: offer.name,
        discountType: offer.discount_type,
        discountValue: offer.discount_value
      }));

      return {
        success: true,
        actualPrice: actualPrice || data.regularPrice,
        discountAmount,
        appliedOffers
      };
    } catch (error) {
      console.error('Error calculating offer price:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to calculate offer price'
      };
    }
  }

  async calculateActualPriceForService(serviceId: string): Promise<PriceCalculationResult> {
    try {
      const service = await Service.findById(serviceId);
      if (!service) {
        return { success: false, error: 'Service not found' };
      }

      return this.calculateOfferPrice({
        regularPrice: service.regularPrice,
        serviceId
      });
    } catch (error) {
      console.error('Error calculating actual price for service:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to calculate actual price'
      };
    }
  }

  async calculateActualPriceForCategory(categoryId: string): Promise<PriceCalculationResult> {
    try {
      const services = await Service.find({ categoryId });
      if (services.length === 0) {
        return { success: false, error: 'No services found for category' };
      }

      // Calculate average price for category
      const totalPrice = services.reduce((sum, service) => sum + service.regularPrice, 0);
      const averagePrice = totalPrice / services.length;

      return this.calculateOfferPrice({
        regularPrice: averagePrice,
        categoryId
      });
    } catch (error) {
      console.error('Error calculating actual price for category:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to calculate actual price'
      };
    }
  }

  // Service Price Updates
  async updateServicePrices(data: BulkUpdateServicePricesDTO): Promise<ServicePriceUpdateResult> {
    try {
      let services: any[] = [];

      if (data.serviceIds && data.serviceIds.length > 0) {
        services = await Service.find({ _id: { $in: data.serviceIds.map(id => new Types.ObjectId(id)) } });
      } else if (data.categoryIds && data.categoryIds.length > 0) {
        services = await Service.find({ categoryId: { $in: data.categoryIds.map(id => new Types.ObjectId(id)) } });
      } else {
        services = await Service.find();
      }

      const now = new Date();
      const offers = await Offer.find({
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      });

      let updatedCount = 0;

      for (const service of services) {
        const matchingOffers = offers.filter(offer => {
          const matchesService = offer.service_ids.some((id: any) => id.toString() === service._id.toString());
          const matchesCategory = offer.category_ids.some((id: any) => id.toString() === service.categoryId.toString());
          return matchesService || matchesCategory;
        });

        const actualPrice = calculateActualPrice(service.regularPrice, matchingOffers);
        if (actualPrice !== null && actualPrice !== service.actualPrice) {
          service.actualPrice = actualPrice;
          await service.save();
          updatedCount++;
        }
      }

      return {
        success: true,
        updatedServices: updatedCount
      };
    } catch (error) {
      console.error('Error updating service prices:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update service prices'
      };
    }
  }

  async updatePricesForService(serviceId: string): Promise<ServicePriceUpdateResult> {
    return this.updateServicePrices({ serviceIds: [serviceId] });
  }

  async updatePricesForCategory(categoryId: string): Promise<ServicePriceUpdateResult> {
    return this.updateServicePrices({ categoryIds: [categoryId] });
  }

  async updateAllServicePrices(): Promise<ServicePriceUpdateResult> {
    return this.updateServicePrices({});
  }

  // Validation
  async validateOffer(data: ValidateOfferDTO): Promise<ValidationResult> {
    try {
      const offer = await Offer.findById(data.offerId);
      if (!offer) {
        return { valid: false, errors: ['Offer not found'] };
      }

      const now = new Date();
      const isActive = now >= offer.valid_from && now <= offer.valid_until;

      if (data.serviceId) {
        const hasService = offer.service_ids.some((id: any) => id.toString() === data.serviceId);
        if (!hasService) {
          return { valid: false, errors: ['Offer does not apply to this service'] };
        }
      }

      if (data.categoryId) {
        const hasCategory = offer.category_ids.some((id: any) => id.toString() === data.categoryId);
        if (!hasCategory) {
          return { valid: false, errors: ['Offer does not apply to this category'] };
        }
      }

      if (data.userId) {
        if (offer.user_id && offer.user_id.toString() !== data.userId) {
          return { valid: false, errors: ['Offer is not valid for this user'] };
        }
      }

      return { valid: isActive };
    } catch (error) {
      console.error('Error validating offer:', error);
      return { valid: false, errors: ['Validation failed'] };
    }
  }

  async validateOfferData(data: OfferValidationDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    if (data.name !== undefined && (!data.name || data.name.trim().length < 3)) {
      errors.push('Offer name must be at least 3 characters long');
    }

    if (data.discountType !== undefined && !['percentage', 'fixed'].includes(data.discountType)) {
      errors.push('Invalid discount type');
    }

    if (data.discountValue !== undefined) {
      if (data.discountValue <= 0) {
        errors.push('Discount value must be greater than 0');
      }
      if (data.discountType === 'percentage' && data.discountValue > 100) {
        errors.push('Percentage discount cannot exceed 100%');
      }
    }

    if (data.validFrom !== undefined && data.validUntil !== undefined) {
      if (data.validFrom >= data.validUntil) {
        errors.push('Valid from date must be before valid until date');
      }
      // Compare only the date part (ignore time)
      const now = new Date();
      const validFromDate = new Date(data.validFrom);
      const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const validFromDateOnly = new Date(validFromDate.getFullYear(), validFromDate.getMonth(), validFromDate.getDate());
      if (validFromDateOnly < nowDateOnly) {
        errors.push('Valid from date cannot be in the past');
      }
    }

    // Allow both arrays to be empty (treat as 'all')
    // Only error if both are undefined or null
    if ((data.serviceIds === undefined || data.serviceIds === null) &&
        (data.categoryIds === undefined || data.categoryIds === null)) {
      errors.push('At least one service or category must be selected');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async checkOfferConflicts(data: Partial<CreateOfferDTO>, excludeId?: string): Promise<ValidationResult> {
    try {
      const errors: string[] = [];

      // Check for overlapping offers with same services/categories
      let query: any = {
        $or: []
      };

      if (data.serviceIds && data.serviceIds.length > 0) {
        query.$or.push({ service_ids: { $in: data.serviceIds.map(id => new Types.ObjectId(id)) } });
      }

      if (data.categoryIds && data.categoryIds.length > 0) {
        query.$or.push({ category_ids: { $in: data.categoryIds.map(id => new Types.ObjectId(id)) } });
      }

      if (excludeId) {
        query._id = { $ne: new Types.ObjectId(excludeId) };
      }

      const conflictingOffers = await Offer.find(query);

      for (const offer of conflictingOffers) {
        if (data.validFrom && data.validUntil) {
          const overlapStart = Math.max(data.validFrom.getTime(), offer.valid_from.getTime());
          const overlapEnd = Math.min(data.validUntil.getTime(), offer.valid_until.getTime());

          if (overlapStart < overlapEnd) {
            errors.push(`Conflicts with offer "${offer.name}" (${new Date(overlapStart).toDateString()} - ${new Date(overlapEnd).toDateString()})`);
          }
        }
      }

      return {
        valid: errors.length === 0,
        errors: errors.length > 0 ? errors : undefined
      };
    } catch (error) {
      console.error('Error checking offer conflicts:', error);
      return { valid: false, errors: ['Failed to check conflicts'] };
    }
  }

  // Statistics
  async getOfferStats(data: GetOfferStatsDTO): Promise<OfferStatsResult> {
    try {
      let query: any = {};

      if (data.offerId) {
        query._id = new Types.ObjectId(data.offerId);
      }

      if (data.startDate || data.endDate) {
        query.created_at = {};
        if (data.startDate) query.created_at.$gte = data.startDate;
        if (data.endDate) query.created_at.$lte = data.endDate;
      }

      const [totalOffers, activeOffers, expiredOffers] = await Promise.all([
        Offer.countDocuments(query),
        Offer.countDocuments({
          ...query,
          valid_from: { $lte: new Date() },
          valid_until: { $gte: new Date() }
        }),
        Offer.countDocuments({
          ...query,
          valid_until: { $lt: new Date() }
        })
      ]);

      const stats = {
        totalOffers,
        activeOffers,
        expiredOffers,
        upcomingOffers: totalOffers - activeOffers - expiredOffers
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting offer stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get offer stats'
      };
    }
  }

  async getOffersStats(): Promise<OfferStatsResult> {
    return this.getOfferStats({});
  }

  // Utilities
  formatOfferForResponse(offer: any): any {
    return {
      _id: offer._id,
      name: offer.name,
      categoryIds: offer.category_ids?.map((cat: any) => ({
        _id: cat._id || cat,
        name: cat.name
      })) || [],
      category_ids: offer.category_ids?.map((cat: any) => ({
        _id: cat._id || cat,
        name: cat.name
      })) || [],
      serviceIds: offer.service_ids?.map((service: any) => ({
        _id: service._id || service,
        name: service.name
      })) || [],
      userId: offer.user_id ? {
        _id: offer.user_id._id || offer.user_id,
        name: offer.user_id.name
      } : null,
      discountType: offer.discount_type,
      discountValue: offer.discount_value,
      discount_type: offer.discount_type,
      discount_value: offer.discount_value,
      validFrom: offer.valid_from,
      validUntil: offer.valid_until,
      createdAt: offer.created_at,
      isActive: new Date() >= offer.valid_from && new Date() <= offer.valid_until
    };
  }

  sanitizeOfferData(data: any): any {
    const sanitized: any = {};
    
    const allowedFields = [
      'name', 'categoryIds', 'serviceIds', 'userId', 'discountType', 
      'discountValue', 'validFrom', 'validUntil'
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        sanitized[field] = data[field];
      }
    }

    return sanitized;
  }

  async getOfferById(offerId: string): Promise<any> {
    try {
      return await Offer.findById(offerId);
    } catch (error) {
      console.error('Error getting offer by ID:', error);
      return null;
    }
  }

  async isOfferActive(offerId: string): Promise<boolean> {
    try {
      const offer = await Offer.findById(offerId);
      if (!offer) return false;

      const now = new Date();
      return now >= offer.valid_from && now <= offer.valid_until;
    } catch (error) {
      console.error('Error checking if offer is active:', error);
      return false;
    }
  }

  async getOffersByDateRange(startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await Offer.find({
        $or: [
          {
            valid_from: { $lte: endDate },
            valid_until: { $gte: startDate }
          },
          {
            created_at: { $gte: startDate, $lte: endDate }
          }
        ]
      }).populate('category_ids', 'name')
        .populate('service_ids', 'name')
        .populate('user_id', 'name')
        .lean();
    } catch (error) {
      console.error('Error getting offers by date range:', error);
      return [];
    }
  }
} 