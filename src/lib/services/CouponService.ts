import { CouponRepository } from '@/lib/repositories/CouponRepository';
import { ICouponRepository } from '@/lib/repositories/interfaces';
import { Coupon, ICoupon } from '@/lib/models/Coupon';
import { Service } from '@/lib/models/Services';
import { Offer } from '@/lib/models/Offer';
import { calculateActualPrice } from '@/lib/utils/price';
import { Types } from 'mongoose';

// DTOs
export interface CreateCouponDTO {
  code: string;
  name?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  validFrom: Date;
  validUntil: Date;
  serviceIds?: string[];
  categoryIds?: string[];
  description?: string;
  maxUsage?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
}

export interface UpdateCouponDTO {
  couponId: string;
  couponData: Partial<CreateCouponDTO>;
}

export interface GetCouponDTO {
  couponId: string;
}

export interface GetCouponsDTO {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'expired' | 'inactive';
  discountType?: 'percentage' | 'fixed';
  validFrom?: Date;
  validUntil?: Date;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface VerifyCouponDTO {
  code: string;
  items: Array<{
    serviceId: string;
    quantity: number;
  }>;
  userId?: string;
  totalAmount?: number;
}

export interface ValidateCouponDTO {
  code: string;
  serviceIds?: string[];
  categoryIds?: string[];
  amount?: number;
  userId?: string;
}

export interface ApplyCouponDTO {
  couponId: string;
  serviceIds: string[];
  categoryIds?: string[];
}

export interface DeactivateCouponDTO {
  couponId: string;
  reason?: string;
}

export interface GetCouponStatsDTO {
  couponId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface GenerateCouponCodeDTO {
  prefix?: string;
  length?: number;
  includeNumbers?: boolean;
  includeUppercase?: boolean;
}

// Result types
export interface CouponResult {
  success: boolean;
  coupon?: any;
  error?: string;
}

export interface CouponsResult {
  success: boolean;
  coupons?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface VerifyCouponResult {
  success: boolean;
  coupon?: any;
  discountAmount?: number;
  totalAmount?: number;
  finalAmount?: number;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
  coupon?: any;
}

export interface CouponStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface GenerateCodeResult {
  success: boolean;
  code?: string;
  error?: string;
}

// Service interface
export interface ICouponService {
  // CRUD Operations
  createCoupon(data: CreateCouponDTO): Promise<CouponResult>;
  getCoupon(data: GetCouponDTO): Promise<CouponResult>;
  getCoupons(data: GetCouponsDTO): Promise<CouponsResult>;
  updateCoupon(data: UpdateCouponDTO): Promise<CouponResult>;
  deleteCoupon(couponId: string): Promise<CouponResult>;
  deactivateCoupon(data: DeactivateCouponDTO): Promise<CouponResult>;

  // Validation and Verification
  verifyCoupon(data: VerifyCouponDTO): Promise<VerifyCouponResult>;
  validateCoupon(data: ValidateCouponDTO): Promise<ValidationResult>;
  isCouponValid(coupon: any, date?: Date): boolean;
  isCouponActive(coupon: any): boolean;
  checkCouponEligibility(coupon: any, serviceIds: string[], categoryIds?: string[]): boolean;

  // Discount Calculations
  calculateDiscount(coupon: any, amount: number): number;
  applyCouponToServices(data: ApplyCouponDTO): Promise<CouponResult>;
  calculateFinalPrice(originalPrice: number, discountAmount: number): number;

  // Utilities
  generateCouponCode(data: GenerateCouponCodeDTO): Promise<GenerateCodeResult>;
  formatCouponForResponse(coupon: any): any;
  validateCouponData(data: CreateCouponDTO): Promise<ValidationResult>;
  sanitizeCouponData(data: any): any;

  // Statistics
  getCouponStats(data: GetCouponStatsDTO): Promise<CouponStatsResult>;
  getCouponUsageStats(couponId: string): Promise<any>;
  getActiveCoupons(): Promise<CouponsResult>;
  getExpiredCoupons(): Promise<CouponsResult>;
}

// Service implementation
export class CouponService implements ICouponService {
  private couponRepository: ICouponRepository;

  constructor(couponRepository?: ICouponRepository) {
    this.couponRepository = couponRepository || new CouponRepository();
  }

  // CRUD Operations
  async createCoupon(data: CreateCouponDTO): Promise<CouponResult> {
    try {
      // Validate coupon data
      const validation = await this.validateCouponData(data);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid coupon data'
        };
      }

      // Check if coupon code already exists
      const existingCoupon = await Coupon.findOne({ code: data.code.toUpperCase() });
      if (existingCoupon) {
        return {
          success: false,
          error: 'Coupon code already exists'
        };
      }

      // Check if coupon name already exists (case-insensitive)
      if (data.name) {
        const existingName = await Coupon.findOne({ name: { $regex: `^${data.name}$`, $options: 'i' } });
        if (existingName) {
          return {
            success: false,
            error: 'Coupon name already exists'
          };
        }
      }

      // Prepare coupon data
      const couponData: Partial<ICoupon> = {
        code: data.code.toUpperCase(),
        name: data.name,
        discount_type: data.discountType,
        discount_value: data.discountValue,
        valid_from: data.validFrom,
        valid_until: data.validUntil,
        service_ids: data.serviceIds?.map(id => new Types.ObjectId(id)),
        category_ids: data.categoryIds?.map(id => new Types.ObjectId(id)),
        is_deleted: false
      };

      // Add optional fields if provided
      if (data.description) (couponData as any).description = data.description;
      if (data.maxUsage) (couponData as any).max_usage = data.maxUsage;
      if (data.minOrderAmount) (couponData as any).min_order_amount = data.minOrderAmount;
      if (data.maxDiscountAmount) (couponData as any).max_discount_amount = data.maxDiscountAmount;

      const coupon = await this.couponRepository.create(couponData);
      const formattedCoupon = this.formatCouponForResponse(coupon);

      return {
        success: true,
        coupon: formattedCoupon
      };
    } catch (error) {
      console.error('Error creating coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create coupon'
      };
    }
  }

  async getCoupon(data: GetCouponDTO): Promise<CouponResult> {
    try {
      const coupon = await this.couponRepository.getById(data.couponId);
      
      if (!coupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      const formattedCoupon = this.formatCouponForResponse(coupon);
      return {
        success: true,
        coupon: formattedCoupon
      };
    } catch (error) {
      console.error('Error getting coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get coupon'
      };
    }
  }

  async getCoupons(data: GetCouponsDTO): Promise<CouponsResult> {
    try {
      // Remove any date/status filtering for admin
      const coupons = await this.couponRepository.getAll();
      console.log('[CouponService] getCoupons - found', coupons.length, 'coupons');
      if (coupons.length > 0) {
        console.log('[CouponService] getCoupons - first coupon fields:', Object.keys(coupons[0]));
      }
      const formattedCoupons = coupons.map(coupon => this.formatCouponForResponse(coupon));
      return {
        success: true,
        coupons: formattedCoupons
      };
    } catch (error) {
      console.error('Error getting coupons:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get coupons'
      };
    }
  }

  async updateCoupon(data: UpdateCouponDTO): Promise<CouponResult> {
    try {
      // Check if coupon exists
      const existingCoupon = await this.couponRepository.getById(data.couponId);
      if (!existingCoupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      // Validate update data
      const validation = await this.validateCouponData(data.couponData as CreateCouponDTO);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid coupon data'
        };
      }

      // Check if new code conflicts with existing coupon
      if (data.couponData.code) {
        const codeConflict = await Coupon.findOne({
          code: data.couponData.code.toUpperCase(),
          _id: { $ne: data.couponId }
        });
        if (codeConflict) {
          return {
            success: false,
            error: 'Coupon code already exists'
          };
        }
      }

      // Prepare update data
      const updateData: any = {};
      
      if (data.couponData.code !== undefined) updateData.code = data.couponData.code.toUpperCase();
      if (data.couponData.discountType !== undefined) updateData.discount_type = data.couponData.discountType;
      if (data.couponData.discountValue !== undefined) updateData.discount_value = data.couponData.discountValue;
      if (data.couponData.validFrom !== undefined) updateData.valid_from = data.couponData.validFrom;
      if (data.couponData.validUntil !== undefined) updateData.valid_until = data.couponData.validUntil;
      if (data.couponData.serviceIds !== undefined) {
        updateData.service_ids = data.couponData.serviceIds.map(id => new Types.ObjectId(id));
      }
      if (data.couponData.categoryIds !== undefined) {
        updateData.category_ids = data.couponData.categoryIds.map(id => new Types.ObjectId(id));
      }
      if (data.couponData.description !== undefined) updateData.description = data.couponData.description;
      if (data.couponData.maxUsage !== undefined) updateData.max_usage = data.couponData.maxUsage;
      if (data.couponData.minOrderAmount !== undefined) updateData.min_order_amount = data.couponData.minOrderAmount;
      if (data.couponData.maxDiscountAmount !== undefined) updateData.max_discount_amount = data.couponData.maxDiscountAmount;

      const updatedCoupon = await this.couponRepository.updateById(data.couponId, updateData);
      const formattedCoupon = this.formatCouponForResponse(updatedCoupon);

      return {
        success: true,
        coupon: formattedCoupon
      };
    } catch (error) {
      console.error('Error updating coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update coupon'
      };
    }
  }

  async deleteCoupon(couponId: string): Promise<CouponResult> {
    try {
      const coupon = await this.couponRepository.deleteById(couponId);
      
      if (!coupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Error deleting coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete coupon'
      };
    }
  }

  async deactivateCoupon(data: DeactivateCouponDTO): Promise<CouponResult> {
    try {
      const coupon = await this.couponRepository.updateById(data.couponId, {
        is_deleted: true
      });

      if (!coupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      const formattedCoupon = this.formatCouponForResponse(coupon);
      return {
        success: true,
        coupon: formattedCoupon
      };
    } catch (error) {
      console.error('Error deactivating coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to deactivate coupon'
      };
    }
  }

  // Validation and Verification
  async verifyCoupon(data: VerifyCouponDTO): Promise<VerifyCouponResult> {
    try {
      const coupon = await Coupon.findOne({ code: data.code.toUpperCase() });
      
      if (!coupon) {
        return {
          success: false,
          error: 'Invalid coupon code'
        };
      }

      // Check if coupon is active
      if (!this.isCouponActive(coupon)) {
        return {
          success: false,
          error: 'Coupon is not active'
        };
      }

      // Check if coupon is valid
      if (!this.isCouponValid(coupon)) {
        return {
          success: false,
          error: 'Coupon has expired or is not yet valid'
        };
      }

      // Get services from cart items
      const cartServiceIds = data.items.map(item => item.serviceId);
      const services = await Service.find({ _id: { $in: cartServiceIds } });

      // Check coupon eligibility
      const serviceIds = services.map(service => service._id.toString());
      const categoryIds = services.map(service => service.categoryId.toString());
      
      if (!this.checkCouponEligibility(coupon, serviceIds, categoryIds)) {
        return {
          success: false,
          error: 'Coupon is not valid for any of the selected services'
        };
      }

      // Calculate total amount for eligible services
      const eligibleServices = services.filter(service => {
        const serviceId = service._id.toString();
        const categoryId = service.categoryId.toString();
        
        const matchesService = coupon.service_ids?.some((id: any) => id.toString() === serviceId);
        const matchesCategory = coupon.category_ids?.some((id: any) => id.toString() === categoryId);
        
        return matchesService || matchesCategory;
      });

      const totalAmount = eligibleServices.reduce((total, service) => {
        const item = data.items.find(item => item.serviceId === service._id.toString());
        if (!item) return total;
        
        const price = service.actualPrice || service.regularPrice;
        return total + (price * item.quantity);
      }, 0);

      // Check minimum order amount
      if (coupon.min_order_amount && totalAmount < coupon.min_order_amount) {
        return {
          success: false,
          error: `Minimum order amount of ₹${coupon.min_order_amount} required`
        };
      }

      // Calculate discount
      const discountAmount = this.calculateDiscount(coupon, totalAmount);
      const finalAmount = this.calculateFinalPrice(totalAmount, discountAmount);

      // Apply coupon to services (update actual prices)
      await this.applyCouponToServices({
        couponId: coupon._id.toString(),
        serviceIds: eligibleServices.map(service => service._id.toString()),
        categoryIds: eligibleServices.map(service => service.categoryId.toString())
      });

      const formattedCoupon = this.formatCouponForResponse(coupon);

      return {
        success: true,
        coupon: formattedCoupon,
        discountAmount: Math.round(discountAmount),
        totalAmount: Math.round(totalAmount),
        finalAmount: Math.round(finalAmount)
      };
    } catch (error) {
      console.error('Error verifying coupon:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify coupon'
      };
    }
  }

  async validateCoupon(data: ValidateCouponDTO): Promise<ValidationResult> {
    try {
      const coupon = await Coupon.findOne({ code: data.code.toUpperCase() });
      
      if (!coupon) {
        return {
          valid: false,
          errors: ['Invalid coupon code']
        };
      }

      const errors: string[] = [];

      // Check if coupon is active
      if (!this.isCouponActive(coupon)) {
        errors.push('Coupon is not active');
      }

      // Check if coupon is valid
      if (!this.isCouponValid(coupon)) {
        errors.push('Coupon has expired or is not yet valid');
      }

      // Check eligibility if service/category IDs provided
      if (data.serviceIds && data.categoryIds) {
        if (!this.checkCouponEligibility(coupon, data.serviceIds, data.categoryIds)) {
          errors.push('Coupon is not valid for the selected services');
        }
      }

      // Check minimum order amount
      if (data.amount && coupon.min_order_amount && data.amount < coupon.min_order_amount) {
        errors.push(`Minimum order amount of ₹${coupon.min_order_amount} required`);
      }

      return {
        valid: errors.length === 0,
        errors: errors.length > 0 ? errors : undefined,
        coupon: this.formatCouponForResponse(coupon)
      };
    } catch (error) {
      console.error('Error validating coupon:', error);
      return {
        valid: false,
        errors: ['Failed to validate coupon']
      };
    }
  }

  isCouponValid(coupon: any, date: Date = new Date()): boolean {
    return date >= new Date(coupon.valid_from) && date <= new Date(coupon.valid_until);
  }

  isCouponActive(coupon: any): boolean {
    const now = new Date();
    const from = new Date(coupon.valid_from);
    const until = new Date(coupon.valid_until);
    const active = !coupon.is_deleted && from <= now && until >= now;
    console.log('[isCouponActive] now:', now.toISOString(), 'valid_from:', from.toISOString(), 'valid_until:', until.toISOString(), 'is_deleted:', coupon.is_deleted, '=> active:', active);
    return active;
  }

  checkCouponEligibility(coupon: any, serviceIds: string[], categoryIds?: string[]): boolean {
    // If no service/category restrictions, coupon is valid for all
    if ((!coupon.service_ids || coupon.service_ids.length === 0) && 
        (!coupon.category_ids || coupon.category_ids.length === 0)) {
      return true;
    }

    // Check service eligibility
    const matchesService = coupon.service_ids?.some((id: any) => 
      serviceIds.includes(id.toString())
    );

    // Check category eligibility
    const matchesCategory = categoryIds && coupon.category_ids?.some((id: any) => 
      categoryIds.includes(id.toString())
    );

    return matchesService || matchesCategory;
  }

  // Discount Calculations
  calculateDiscount(coupon: any, amount: number): number {
    let discountAmount = 0;

    if (coupon.discount_type === 'percentage') {
      discountAmount = (amount * coupon.discount_value) / 100;
    } else {
      discountAmount = coupon.discount_value;
    }

    // Apply maximum discount limit if set
    if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
      discountAmount = coupon.max_discount_amount;
    }

    // Ensure discount doesn't exceed amount
    return Math.min(discountAmount, amount);
  }

  async applyCouponToServices(data: ApplyCouponDTO): Promise<CouponResult> {
    try {
      const coupon = await this.couponRepository.getById(data.couponId);
      if (!coupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      const services = await Service.find({ _id: { $in: data.serviceIds } });
      const now = new Date();

      // Get active offers
      const allOffers = await Offer.find({
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      });

      for (const service of services) {
        // Calculate offer price first
        const matchingOffers = allOffers.filter(offer => {
          const matchesService = offer.service_ids.some((id: Types.ObjectId) => 
            id.toString() === service._id.toString()
          );
          const matchesCategory = data.categoryIds && offer.category_ids.some((id: Types.ObjectId) => 
            data.categoryIds!.includes(id.toString())
          );
          return matchesService || matchesCategory;
        });
        
        const offerPrice = calculateActualPrice(service.regularPrice, matchingOffers) ?? service.regularPrice;
        
        // Apply coupon discount
        let newActualPrice = offerPrice;
        if (coupon.discount_type === 'percentage') {
          newActualPrice = offerPrice * (1 - coupon.discount_value / 100);
        } else {
          newActualPrice = Math.max(0, offerPrice - coupon.discount_value);
        }
        
        await Service.findByIdAndUpdate(service._id, { 
          actualPrice: Math.round(newActualPrice) 
        });
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Error applying coupon to services:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to apply coupon to services'
      };
    }
  }

  calculateFinalPrice(originalPrice: number, discountAmount: number): number {
    return Math.max(0, originalPrice - discountAmount);
  }

  // Utilities
  async generateCouponCode(data: GenerateCouponCodeDTO): Promise<GenerateCodeResult> {
    try {
      const prefix = data.prefix || 'COUPON';
      const length = data.length || 8;
      const includeNumbers = data.includeNumbers !== false;
      const includeUppercase = data.includeUppercase !== false;

      let code: string;
      let attempts = 0;
      const maxAttempts = 10;

      do {
        code = this.generateRandomCode(prefix, length, includeNumbers, includeUppercase);
        attempts++;
        
        if (attempts > maxAttempts) {
          return {
            success: false,
            error: 'Unable to generate unique coupon code'
          };
        }
      } while (await this.isCodeExists(code));

      return {
        success: true,
        code
      };
    } catch (error) {
      console.error('Error generating coupon code:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate coupon code'
      };
    }
  }

  private generateRandomCode(prefix: string, length: number, includeNumbers: boolean, includeUppercase: boolean): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let pool = chars;
    
    if (includeNumbers) pool += numbers;
    if (!includeUppercase) pool = pool.toLowerCase();
    
    let code = prefix;
    for (let i = 0; i < length - prefix.length; i++) {
      code += pool.charAt(Math.floor(Math.random() * pool.length));
    }
    
    return code;
  }

  private async isCodeExists(code: string): Promise<boolean> {
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    return !!existingCoupon;
  }

  formatCouponForResponse(coupon: any): any {
    return {
      _id: coupon._id,
      code: coupon.code,
      name: coupon.name,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      validFrom: coupon.valid_from,
      validUntil: coupon.valid_until,
      serviceIds: coupon.service_ids,
      categoryIds: coupon.category_ids,
      description: coupon.description,
      maxUsage: coupon.max_usage,
      minOrderAmount: coupon.min_order_amount,
      maxDiscountAmount: coupon.max_discount_amount,
      isActive: this.isCouponActive(coupon),
      isValid: this.isCouponValid(coupon),
      createdAt: coupon.created_at,
      updatedAt: coupon.updated_at
    };
  }

  async validateCouponData(data: CreateCouponDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    // Validate code
    if (!data.code || data.code.trim().length < 3) {
      errors.push('Coupon code must be at least 3 characters long');
    }

    // Validate discount type
    if (!['percentage', 'fixed'].includes(data.discountType)) {
      errors.push('Invalid discount type');
    }

    // Validate discount value
    if (data.discountValue <= 0) {
      errors.push('Discount value must be greater than 0');
    }

    if (data.discountType === 'percentage' && data.discountValue > 100) {
      errors.push('Percentage discount cannot exceed 100%');
    }

    // Validate dates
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

    // Validate optional fields
    if (data.maxUsage && data.maxUsage <= 0) {
      errors.push('Maximum usage must be greater than 0');
    }

    if (data.minOrderAmount && data.minOrderAmount <= 0) {
      errors.push('Minimum order amount must be greater than 0');
    }

    if (data.maxDiscountAmount && data.maxDiscountAmount <= 0) {
      errors.push('Maximum discount amount must be greater than 0');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  sanitizeCouponData(data: any): any {
    const sanitized: any = {};
    
    const allowedFields = [
      'code', 'discountType', 'discountValue', 'validFrom', 'validUntil',
      'serviceIds', 'categoryIds', 'description', 'maxUsage', 
      'minOrderAmount', 'maxDiscountAmount'
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        sanitized[field] = data[field];
      }
    }

    return sanitized;
  }

  // Statistics
  async getCouponStats(data: GetCouponStatsDTO): Promise<CouponStatsResult> {
    try {
      const query: any = { is_deleted: false };
      
      if (data.startDate || data.endDate) {
        query.created_at = {};
        if (data.startDate) query.created_at.$gte = data.startDate;
        if (data.endDate) query.created_at.$lte = data.endDate;
      }

      const [totalCoupons, activeCoupons, expiredCoupons, percentageCoupons, fixedCoupons] = await Promise.all([
        Coupon.countDocuments(query),
        Coupon.countDocuments({ ...query, valid_from: { $lte: new Date() }, valid_until: { $gte: new Date() } }),
        Coupon.countDocuments({ ...query, valid_until: { $lt: new Date() } }),
        Coupon.countDocuments({ ...query, discount_type: 'percentage' }),
        Coupon.countDocuments({ ...query, discount_type: 'fixed' })
      ]);

      const stats = {
        totalCoupons,
        activeCoupons,
        expiredCoupons,
        inactiveCoupons: totalCoupons - activeCoupons - expiredCoupons,
        percentageCoupons,
        fixedCoupons,
        averageDiscountValue: await this.calculateAverageDiscountValue(query)
      };

      return {
        success: true,
        stats
      };
    } catch (error) {
      console.error('Error getting coupon stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get coupon stats'
      };
    }
  }

  private async calculateAverageDiscountValue(query: any): Promise<number> {
    const result = await Coupon.aggregate([
      { $match: query },
      { $group: { _id: null, avgDiscount: { $avg: '$discount_value' } } }
    ]);
    return result[0]?.avgDiscount || 0;
  }

  async getCouponUsageStats(couponId: string): Promise<any> {
    try {
      // This would typically involve order data to track actual usage
      // For now, return basic coupon info
      const coupon = await this.couponRepository.getById(couponId);
      if (!coupon) {
        return {
          success: false,
          error: 'Coupon not found'
        };
      }

      return {
        success: true,
        usageStats: {
          couponId: coupon._id,
          code: coupon.code,
          totalUsage: 0, // Would be calculated from orders
          remainingUsage: coupon.max_usage || 'unlimited',
          isActive: this.isCouponActive(coupon),
          isValid: this.isCouponValid(coupon)
        }
      };
    } catch (error) {
      console.error('Error getting coupon usage stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get coupon usage stats'
      };
    }
  }

  async getActiveCoupons(): Promise<CouponsResult> {
    try {
      const now = new Date();
      const coupons = await Coupon.find({
        is_deleted: false,
        valid_from: { $lte: now },
        valid_until: { $gte: now }
      })
      .populate('service_ids', 'name')
      .populate('category_ids', 'name')
      .sort({ created_at: -1 })
      .lean();

      const formattedCoupons = coupons.map(coupon => this.formatCouponForResponse(coupon));

      return {
        success: true,
        coupons: formattedCoupons
      };
    } catch (error) {
      console.error('Error getting active coupons:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get active coupons'
      };
    }
  }

  async getExpiredCoupons(): Promise<CouponsResult> {
    try {
      const now = new Date();
      const coupons = await Coupon.find({
        is_deleted: false,
        valid_until: { $lt: now }
      })
      .populate('service_ids', 'name')
      .populate('category_ids', 'name')
      .sort({ valid_until: -1 })
      .lean();

      const formattedCoupons = coupons.map(coupon => this.formatCouponForResponse(coupon));

      return {
        success: true,
        coupons: formattedCoupons
      };
    } catch (error) {
      console.error('Error getting expired coupons:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get expired coupons'
      };
    }
  }
} 