import { UserRepository } from '@/lib/repositories/UserRepository';
import { OrderRepository } from '@/lib/repositories/OrderRepository';
import { IUserRepository, IOrderRepository } from '@/lib/repositories/interfaces';
import { User } from '@/lib/models/User';
import { Order } from '@/lib/models/Order';
import { Service } from '@/lib/models/Services';
import { Types } from 'mongoose';

// DTOs
export interface GetHelperProfileDTO {
  helperId: string;
}

export interface UpdateHelperProfileDTO {
  helperId: string;
  profileData: HelperProfileData;
}

export interface HelperProfileData {
  name?: string;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  languages?: string[];
  experience?: string;
  achievements?: string[];
  address?: {
    houseFlatName?: string;
    locality?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  phoneNumber?: string;
  avatar?: string;
  services?: string[];
  attachments?: Array<{
    name: string;
    data?: Buffer;
    type: string;
    size: number;
    uploadedAt?: Date;
  }>;
  education?: string;
  certifications?: string[];
  availability?: {
    monday?: { start: string; end: string };
    tuesday?: { start: string; end: string };
    wednesday?: { start: string; end: string };
    thursday?: { start: string; end: string };
    friday?: { start: string; end: string };
    saturday?: { start: string; end: string };
    sunday?: { start: string; end: string };
  };
}

export interface GetHelpersDTO {
  page?: number;
  limit?: number;
  search?: string;
  serviceId?: string;
  isVerified?: boolean;
  isBlocked?: boolean;
  rating?: number;
  city?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetHelperDTO {
  helperId: string;
}

export interface UpdateHelperDTO {
  helperId: string;
  helperData: Partial<HelperProfileData>;
}

export interface ToggleVerifyDTO {
  helperId: string;
  isVerified: boolean;
}

export interface ToggleBlockDTO {
  helperId: string;
  isBlocked: boolean;
}

export interface GetAvailableHelpersDTO {
  serviceId: string;
  date: Date;
  timeSlot: 'morning' | 'afternoon';
  city?: string;
  rating?: number;
}

export interface GetHelperOrdersDTO {
  helperId: string;
  page?: number;
  limit?: number;
  status?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface GetHelperStatsDTO {
  helperId: string;
}

export interface GetHelpersStatsDTO {
  filters?: {
    isVerified?: boolean;
    isBlocked?: boolean;
    serviceId?: string;
    city?: string;
    startDate?: Date;
    endDate?: Date;
  };
}

export interface HelperSearchDTO {
  query: string;
  filters?: {
    serviceId?: string;
    isVerified?: boolean;
    isBlocked?: boolean;
    city?: string;
    rating?: number;
  };
  page?: number;
  limit?: number;
}

export interface AddServiceDTO {
  helperId: string;
  serviceId: string;
}

export interface RemoveServiceDTO {
  helperId: string;
  serviceId: string;
}

export interface UpdateRatingDTO {
  helperId: string;
  rating: number;
}

// Result types
export interface HelperProfileResult {
  success: boolean;
  profile?: any;
  error?: string;
}

export interface HelpersResult {
  success: boolean;
  helpers?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface HelperResult {
  success: boolean;
  helper?: any;
  error?: string;
}

export interface AvailableHelpersResult {
  success: boolean;
  helpers?: any[];
  error?: string;
}

export interface HelperOrdersResult {
  success: boolean;
  orders?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface HelperStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

// Service interface
export interface IHelperService {
  // Profile Management
  getHelperProfile(data: GetHelperProfileDTO): Promise<HelperProfileResult>;
  updateHelperProfile(data: UpdateHelperProfileDTO): Promise<HelperProfileResult>;
  validateHelperProfileData(profileData: HelperProfileData): Promise<ValidationResult>;
  formatHelperProfileForResponse(helper: any): any;

  // Helper Management (Admin)
  getHelpers(data: GetHelpersDTO): Promise<HelpersResult>;
  getHelper(data: GetHelperDTO): Promise<HelperResult>;
  updateHelper(data: UpdateHelperDTO): Promise<HelperResult>;
  toggleHelperVerify(data: ToggleVerifyDTO): Promise<HelperResult>;
  toggleHelperBlock(data: ToggleBlockDTO): Promise<HelperResult>;
  searchHelpers(data: HelperSearchDTO): Promise<HelpersResult>;

  // Availability and Services
  getAvailableHelpers(data: GetAvailableHelpersDTO): Promise<AvailableHelpersResult>;
  checkHelperAvailability(helperId: string, date: Date, timeSlot: string): Promise<boolean>;
  addServiceToHelper(data: AddServiceDTO): Promise<HelperResult>;
  removeServiceFromHelper(data: RemoveServiceDTO): Promise<HelperResult>;
  updateHelperRating(data: UpdateRatingDTO): Promise<HelperResult>;

  // Orders and Work
  getHelperOrders(data: GetHelperOrdersDTO): Promise<HelperOrdersResult>;
  getHelperOrderHistory(helperId: string): Promise<any>;

  // Statistics
  getHelperStats(data: GetHelperStatsDTO): Promise<HelperStatsResult>;
  getHelpersStats(data: GetHelpersStatsDTO): Promise<HelperStatsResult>;
  getHelperActivity(helperId: string): Promise<any>;

  // Validation and Utilities
  validateHelperData(helperData: Partial<HelperProfileData>): Promise<ValidationResult>;
  validateHelperAvailability(availability: any): Promise<ValidationResult>;
  sanitizeHelperData(helperData: any): any;
  getHelperById(helperId: string): Promise<any>;
  isHelperVerified(helperId: string): Promise<boolean>;
  isHelperBlocked(helperId: string): Promise<boolean>;
  calculateHelperRating(helperId: string): Promise<number>;
}

// Service implementation
export class HelperService implements IHelperService {
  private userRepository: IUserRepository;
  private orderRepository: IOrderRepository;

  constructor(
    userRepository?: IUserRepository,
    orderRepository?: IOrderRepository
  ) {
    this.userRepository = userRepository || new UserRepository();
    this.orderRepository = orderRepository || new OrderRepository();
  }

  // Profile Management
  async getHelperProfile(data: GetHelperProfileDTO): Promise<HelperProfileResult> {
    try {
      console.log('HelperService - getHelperProfile called with helperId:', data.helperId);
      
      const helper = await this.userRepository.findUserById(data.helperId);
      console.log('HelperService - User found:', {
        found: !!helper,
        id: helper?._id,
        role: helper?.role,
        email: helper?.email
      });
      
      if (!helper) {
        console.log('HelperService - Helper not found');
        return { success: false, error: 'Helper not found' };
      }

      if (helper.role !== 'helper') {
        console.log('HelperService - User is not a helper, role:', helper.role);
        return { success: false, error: 'User is not a helper' };
      }

      console.log('HelperService - Helper found, formatting profile');
      const formattedProfile = this.formatHelperProfileForResponse(helper);
      console.log('HelperService - Formatted profile role:', formattedProfile.role);
      
      return { success: true, profile: formattedProfile };
    } catch (error) {
      console.error('HelperService - Error getting helper profile:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper profile'
      };
    }
  }

  async updateHelperProfile(data: UpdateHelperProfileDTO): Promise<HelperProfileResult> {
    try {
      const helper = await this.userRepository.findUserById(data.helperId);
      if (!helper || helper.role !== 'helper') {
        return { success: false, error: 'Helper not found' };
      }

      const validation = await this.validateHelperProfileData(data.profileData);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid profile data'
        };
      }

      const updateData: any = {};
      
      if (data.profileData.name !== undefined) updateData.name = data.profileData.name;
      if (data.profileData.dob !== undefined) updateData.dob = data.profileData.dob;
      if (data.profileData.gender !== undefined) updateData.gender = data.profileData.gender;
      if (data.profileData.languages !== undefined) {
        updateData.languages = Array.isArray(data.profileData.languages) 
          ? data.profileData.languages 
          : (data.profileData.languages ? [data.profileData.languages] : []);
      }
      if (data.profileData.experience !== undefined) updateData.experience = data.profileData.experience;
      if (data.profileData.achievements !== undefined) {
        updateData.achievements = Array.isArray(data.profileData.achievements) 
          ? data.profileData.achievements 
          : (data.profileData.achievements ? [data.profileData.achievements] : []);
      }
      if (data.profileData.address !== undefined) updateData.address = data.profileData.address;
      if (data.profileData.phoneNumber !== undefined) updateData.phoneNumber = data.profileData.phoneNumber;
      if (data.profileData.avatar !== undefined) updateData.avatar = data.profileData.avatar;
      if (data.profileData.services !== undefined) {
        updateData.services = data.profileData.services.map(id => new Types.ObjectId(id));
      }
      if (data.profileData.attachments !== undefined) updateData.attachments = data.profileData.attachments;
      if (data.profileData.education !== undefined) updateData.education = data.profileData.education;
      if (data.profileData.certifications !== undefined) {
        updateData.certifications = Array.isArray(data.profileData.certifications) 
          ? data.profileData.certifications 
          : (data.profileData.certifications ? [data.profileData.certifications] : []);
      }
      if (data.profileData.availability !== undefined) updateData.availability = data.profileData.availability;

      const updatedHelper = await this.userRepository.updateUser(data.helperId, updateData);
      const formattedProfile = this.formatHelperProfileForResponse(updatedHelper);

      return { success: true, profile: formattedProfile };
    } catch (error) {
      console.error('Error updating helper profile:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update helper profile'
      };
    }
  }

  async validateHelperProfileData(profileData: HelperProfileData): Promise<ValidationResult> {
    const errors: string[] = [];

    if (profileData.name !== undefined && (!profileData.name || profileData.name.trim().length < 2)) {
      errors.push('Name must be at least 2 characters long');
    }

    if (profileData.phoneNumber !== undefined && profileData.phoneNumber && !/^\d{10}$/.test(profileData.phoneNumber)) {
      errors.push('Invalid phone number format');
    }

    if (profileData.dob !== undefined && profileData.dob) {
      const dob = new Date(profileData.dob);
      const today = new Date();
      if (dob > today) {
        errors.push('Date of birth cannot be in the future');
      }
      if (dob < new Date('1900-01-01')) {
        errors.push('Date of birth is too far in the past');
      }
    }

    if (profileData.gender !== undefined && profileData.gender && !['male', 'female', 'other'].includes(profileData.gender)) {
      errors.push('Invalid gender value');
    }

    if (profileData.languages !== undefined && profileData.languages) {
      if (!Array.isArray(profileData.languages)) {
        errors.push('Languages must be an array');
      } else if (profileData.languages.some(lang => !lang || lang.trim().length === 0)) {
        errors.push('Languages cannot contain empty values');
      }
    }

    if (profileData.address !== undefined && profileData.address) {
      const { pincode } = profileData.address;
      if (pincode && !/^\d{6}$/.test(pincode)) {
        errors.push('Pincode must be 6 digits');
      }
    }

    if (profileData.availability !== undefined) {
      const availabilityValidation = await this.validateHelperAvailability(profileData.availability);
      if (!availabilityValidation.valid) {
        errors.push(...(availabilityValidation.errors || []));
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  formatHelperProfileForResponse(helper: any): any {
    return {
      _id: helper._id,
      email: helper.email,
      name: helper.name || '',
      role: helper.role,
      dob: helper.dob ? new Date(helper.dob).toISOString().split('T')[0] : '',
      gender: helper.gender || '',
      languages: helper.languages || [],
      experience: helper.experience || '',
      achievements: helper.achievements || [],
      address: helper.address || {
        houseFlatName: '',
        locality: '',
        city: '',
        state: '',
        pincode: ''
      },
      phoneNumber: helper.phoneNumber || '',
      avatar: helper.avatar || '',
      attachments: helper.attachments || [],
      education: helper.education || '',
      services: helper.services || [],
      certifications: helper.certifications || [],
      availability: helper.availability || {
        monday: { start: '', end: '' },
        tuesday: { start: '', end: '' },
        wednesday: { start: '', end: '' },
        thursday: { start: '', end: '' },
        friday: { start: '', end: '' },
        saturday: { start: '', end: '' },
        sunday: { start: '', end: '' }
      },
      isVerified: helper.isVerified || false,
      isBlocked: helper.isBlocked || false,
      rating: helper.rating || 0,
      totalRatings: helper.totalRatings || 0,
      wallet: helper.wallet || 0,
      createdAt: helper.createdAt,
      updatedAt: helper.updatedAt
    };
  }

  // Helper Management (Admin)
  async getHelpers(data: GetHelpersDTO): Promise<HelpersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      let query: any = { role: 'helper', isDeleted: false };

      if (data.search) {
        query.$or = [
          { name: { $regex: data.search, $options: 'i' } },
          { email: { $regex: data.search, $options: 'i' } },
          { phoneNumber: { $regex: data.search, $options: 'i' } }
        ];
      }
      if (data.serviceId) query.services = new Types.ObjectId(data.serviceId);
      if (data.isVerified !== undefined) query.isVerified = data.isVerified;
      if (data.isBlocked !== undefined) query.isBlocked = data.isBlocked;
      if (data.rating) query.rating = { $gte: data.rating };
      if (data.city) query['address.city'] = { $regex: data.city, $options: 'i' };

      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.name = 1;
      }

      const [helpers, total] = await Promise.all([
        User.find(query)
          .select('-password -refreshTokens')
          .populate('services', 'name')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(query)
      ]);

      const formattedHelpers = helpers.map(helper => ({
        _id: helper._id,
        name: helper.name,
        email: helper.email,
        phoneNumber: helper.phoneNumber,
        avatar: helper.avatar,
        isVerified: helper.isVerified,
        isBlocked: helper.isBlocked,
        rating: helper.rating,
        totalRatings: helper.totalRatings,
        services: helper.services,
        address: helper.address,
        experience: helper.experience,
        languages: helper.languages,
        createdAt: helper.createdAt,
        updatedAt: helper.updatedAt
      }));

      return {
        success: true,
        helpers: formattedHelpers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting helpers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helpers'
      };
    }
  }

  async getHelper(data: GetHelperDTO): Promise<HelperResult> {
    try {
      const helper = await User.findOne({ _id: data.helperId, role: 'helper' })
        .select('-password -refreshTokens')
        .populate('services', 'name description')
        .lean();
      
      if (!helper) {
        return { success: false, error: 'Helper not found' };
      }

      const formattedHelper = this.formatHelperProfileForResponse(helper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error getting helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper'
      };
    }
  }

  async updateHelper(data: UpdateHelperDTO): Promise<HelperResult> {
    try {
      const validation = await this.validateHelperData(data.helperData);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid helper data'
        };
      }

      const updatedHelper = await this.userRepository.updateUser(data.helperId, data.helperData);
      const formattedHelper = this.formatHelperProfileForResponse(updatedHelper);

      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error updating helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update helper'
      };
    }
  }

  async toggleHelperVerify(data: ToggleVerifyDTO): Promise<HelperResult> {
    try {
      const helper = await User.findOneAndUpdate(
        { _id: data.helperId, role: 'helper' },
        { isVerified: data.isVerified },
        { new: true }
      ).select('-password -refreshTokens');

      if (!helper) {
        return { success: false, error: 'Helper not found' };
      }

      const formattedHelper = this.formatHelperProfileForResponse(helper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error toggling helper verification:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle helper verification'
      };
    }
  }

  async toggleHelperBlock(data: ToggleBlockDTO): Promise<HelperResult> {
    try {
      const helper = await User.findByIdAndUpdate(
        data.helperId,
        { isBlocked: data.isBlocked },
        { new: true }
      ).select('-password -refreshTokens');

      if (!helper || helper.role !== 'helper') {
        return { success: false, error: 'Helper not found' };
      }

      const formattedHelper = this.formatHelperProfileForResponse(helper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error toggling helper block:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle helper block'
      };
    }
  }

  async searchHelpers(data: HelperSearchDTO): Promise<HelpersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      const searchQuery: any = {
        role: 'helper',
        isDeleted: false,
        $or: [
          { name: { $regex: data.query, $options: 'i' } },
          { email: { $regex: data.query, $options: 'i' } },
          { phoneNumber: { $regex: data.query, $options: 'i' } }
        ]
      };

      if (data.filters?.serviceId) searchQuery.services = new Types.ObjectId(data.filters.serviceId);
      if (data.filters?.isVerified !== undefined) searchQuery.isVerified = data.filters.isVerified;
      if (data.filters?.isBlocked !== undefined) searchQuery.isBlocked = data.filters.isBlocked;
      if (data.filters?.city) searchQuery['address.city'] = { $regex: data.filters.city, $options: 'i' };
      if (data.filters?.rating) searchQuery.rating = { $gte: data.filters.rating };

      const [helpers, total] = await Promise.all([
        User.find(searchQuery)
          .select('-password -refreshTokens')
          .populate('services', 'name')
          .sort({ name: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(searchQuery)
      ]);

      const formattedHelpers = helpers.map(helper => this.formatHelperProfileForResponse(helper));

      return {
        success: true,
        helpers: formattedHelpers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error searching helpers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search helpers'
      };
    }
  }

  // Availability and Services
  async getAvailableHelpers(data: GetAvailableHelpersDTO): Promise<AvailableHelpersResult> {
    try {
      const bookedHelpers = await Order.find({
        'items.serviceId': new Types.ObjectId(data.serviceId),
        'items.date': new Date(data.date),
        'items.timeSlot': data.timeSlot,
        status: { $in: ['pending', 'confirmed', 'in_progress'] }
      }).distinct('items.helperId');

      const query: any = {
        role: 'helper',
        services: new Types.ObjectId(data.serviceId),
        isBlocked: false,
        isVerified: true,
        _id: { $nin: bookedHelpers }
      };

      if (data.city) query['address.city'] = { $regex: data.city, $options: 'i' };
      if (data.rating) query.rating = { $gte: data.rating };

      const helpers = await User.find(query)
        .select('_id name rating totalRatings avatar address experience languages')
        .sort({ rating: -1, totalRatings: -1 })
        .lean();

      const formattedHelpers = helpers.map(helper => ({
        _id: helper._id,
        name: helper.name,
        rating: helper.rating || 0,
        totalRatings: helper.totalRatings || 0,
        avatar: helper.avatar,
        address: helper.address,
        experience: helper.experience,
        languages: helper.languages
      }));

      return {
        success: true,
        helpers: formattedHelpers
      };
    } catch (error) {
      console.error('Error getting available helpers:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get available helpers'
      };
    }
  }

  async checkHelperAvailability(helperId: string, date: Date, timeSlot: string): Promise<boolean> {
    try {
      const existingOrder = await Order.findOne({
        'items.helperId': new Types.ObjectId(helperId),
        'items.date': new Date(date),
        'items.timeSlot': timeSlot,
        status: { $in: ['pending', 'confirmed', 'in_progress'] }
      });

      return !existingOrder;
    } catch (error) {
      console.error('Error checking helper availability:', error);
      return false;
    }
  }

  async addServiceToHelper(data: AddServiceDTO): Promise<HelperResult> {
    try {
      const helper = await User.findOneAndUpdate(
        { _id: data.helperId, role: 'helper' },
        { $addToSet: { services: new Types.ObjectId(data.serviceId) } },
        { new: true }
      ).select('-password -refreshTokens');

      if (!helper) {
        return { success: false, error: 'Helper not found' };
      }

      const formattedHelper = this.formatHelperProfileForResponse(helper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error adding service to helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add service to helper'
      };
    }
  }

  async removeServiceFromHelper(data: RemoveServiceDTO): Promise<HelperResult> {
    try {
      const helper = await User.findOneAndUpdate(
        { _id: data.helperId, role: 'helper' },
        { $pull: { services: new Types.ObjectId(data.serviceId) } },
        { new: true }
      ).select('-password -refreshTokens');

      if (!helper) {
        return { success: false, error: 'Helper not found' };
      }

      const formattedHelper = this.formatHelperProfileForResponse(helper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error removing service from helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove service from helper'
      };
    }
  }

  async updateHelperRating(data: UpdateRatingDTO): Promise<HelperResult> {
    try {
      const helper = await User.findById(data.helperId);
      if (!helper || helper.role !== 'helper') {
        return { success: false, error: 'Helper not found' };
      }

      const currentTotal = (helper.rating || 0) * (helper.totalRatings || 0);
      const newTotal = currentTotal + data.rating;
      const newTotalRatings = (helper.totalRatings || 0) + 1;
      const newAverageRating = newTotal / newTotalRatings;

      const updatedHelper = await User.findByIdAndUpdate(
        data.helperId,
        {
          rating: Math.round(newAverageRating * 10) / 10,
          totalRatings: newTotalRatings
        },
        { new: true }
      ).select('-password -refreshTokens');

      const formattedHelper = this.formatHelperProfileForResponse(updatedHelper);
      return { success: true, helper: formattedHelper };
    } catch (error) {
      console.error('Error updating helper rating:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update helper rating'
      };
    }
  }

  // Orders and Work
  async getHelperOrders(data: GetHelperOrdersDTO): Promise<HelperOrdersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      let query: any = { 'items.helperId': new Types.ObjectId(data.helperId) };

      if (data.status) query.status = data.status;
      if (data.startDate || data.endDate) {
        query.createdAt = {};
        if (data.startDate) query.createdAt.$gte = data.startDate;
        if (data.endDate) query.createdAt.$lte = data.endDate;
      }

      const [orders, total] = await Promise.all([
        Order.find(query)
          .populate('userId', 'name email')
          .populate('items.serviceId', 'name unit')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Order.countDocuments(query)
      ]);

      const transformedOrders = (orders as any[]).map(order => ({
        _id: order._id.toString(),
        orderNumber: order._id.toString().slice(-6).toUpperCase(),
        customer: {
          name: order.userId.name,
          email: order.userId.email
        },
        items: order.items.map((item: any) => ({
          service: {
            name: item.serviceId.name,
            unit: item.serviceId.unit
          },
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount: order.totalAmount,
        status: order.status,
        address: order.address,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt
      }));

      return {
        success: true,
        orders: transformedOrders,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting helper orders:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper orders'
      };
    }
  }

  async getHelperOrderHistory(helperId: string): Promise<any> {
    try {
      const orders = await Order.find({ 'items.helperId': new Types.ObjectId(helperId) })
        .populate('userId', 'name email')
        .populate('items.serviceId', 'name')
        .sort({ createdAt: -1 })
        .lean();

      const history = {
        totalOrders: orders.length,
        completedOrders: orders.filter(order => order.status === 'completed').length,
        cancelledOrders: orders.filter(order => order.status === 'cancelled').length,
        totalEarnings: orders
          .filter(order => order.status === 'completed')
          .reduce((sum, order) => sum + (order.totalAmount || 0), 0),
        averageOrderValue: orders.length > 0 
          ? orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0) / orders.length 
          : 0,
        recentOrders: (orders as any[]).slice(0, 5).map(order => ({
          id: order._id,
          status: order.status,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
          customerName: order.userId.name
        }))
      };

      return { success: true, history };
    } catch (error) {
      console.error('Error getting helper order history:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper order history'
      };
    }
  }

  // Statistics
  async getHelperStats(data: GetHelperStatsDTO): Promise<HelperStatsResult> {
    try {
      const helper = await User.findById(data.helperId);
      if (!helper || helper.role !== 'helper') {
        return { success: false, error: 'Helper not found' };
      }

      const orders = await Order.find({ 'items.helperId': new Types.ObjectId(data.helperId) });
      
      const stats = {
        totalOrders: orders.length,
        completedOrders: orders.filter(order => order.status === 'completed').length,
        cancelledOrders: orders.filter(order => order.status === 'cancelled').length,
        totalEarnings: orders
          .filter(order => order.status === 'completed')
          .reduce((sum, order) => sum + (order.totalAmount || 0), 0),
        averageOrderValue: orders.length > 0 
          ? orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0) / orders.length 
          : 0,
        rating: helper.rating || 0,
        totalRatings: helper.totalRatings || 0,
        isVerified: helper.isVerified || false,
        isBlocked: helper.isBlocked || false,
        servicesCount: helper.services?.length || 0,
        walletBalance: helper.wallet || 0
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting helper stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper stats'
      };
    }
  }

  async getHelpersStats(data: GetHelpersStatsDTO): Promise<HelperStatsResult> {
    try {
      const query: any = { role: 'helper', isDeleted: false };
      
      if (data.filters?.isVerified !== undefined) query.isVerified = data.filters.isVerified;
      if (data.filters?.isBlocked !== undefined) query.isBlocked = data.filters.isBlocked;
      if (data.filters?.serviceId) query.services = new Types.ObjectId(data.filters.serviceId);
      if (data.filters?.city) query['address.city'] = { $regex: data.filters.city, $options: 'i' };
      if (data.filters?.startDate || data.filters?.endDate) {
        query.createdAt = {};
        if (data.filters.startDate) query.createdAt.$gte = data.filters.startDate;
        if (data.filters.endDate) query.createdAt.$lte = data.filters.endDate;
      }

      const [totalHelpers, verifiedHelpers, blockedHelpers, totalOrders, totalEarnings] = await Promise.all([
        User.countDocuments(query),
        User.countDocuments({ ...query, isVerified: true }),
        User.countDocuments({ ...query, isBlocked: true }),
        Order.countDocuments({ 'items.helperId': { $exists: true } }),
        Order.aggregate([
          { $match: { status: 'completed', 'items.helperId': { $exists: true } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ])
      ]);

      const stats = {
        totalHelpers,
        verifiedHelpers,
        blockedHelpers,
        activeHelpers: totalHelpers - blockedHelpers,
        totalOrders,
        totalEarnings: totalEarnings[0]?.total || 0,
        averageEarningsPerHelper: totalHelpers > 0 ? (totalEarnings[0]?.total || 0) / totalHelpers : 0
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting helpers stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helpers stats'
      };
    }
  }

  async getHelperActivity(helperId: string): Promise<any> {
    try {
      const helper = await User.findById(helperId);
      if (!helper || helper.role !== 'helper') {
        return { success: false, error: 'Helper not found' };
      }

      const orders = await Order.find({ 'items.helperId': new Types.ObjectId(helperId) })
        .populate('userId', 'name')
        .populate('items.serviceId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

      const activity = {
        recentOrders: (orders as any[]).map(order => ({
          id: order._id,
          status: order.status,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
          customerName: order.userId.name,
          serviceName: order.items[0]?.serviceId?.name || 'N/A'
        })),
        lastActive: orders.length > 0 ? orders[0].createdAt : helper.createdAt,
        accountCreated: helper.createdAt,
        totalOrders: orders.length
      };

      return { success: true, activity };
    } catch (error) {
      console.error('Error getting helper activity:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get helper activity'
      };
    }
  }

  // Validation and Utilities
  async validateHelperData(helperData: Partial<HelperProfileData>): Promise<ValidationResult> {
    const errors: string[] = [];

    if (helperData.name && helperData.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (helperData.phoneNumber && !/^\d{10}$/.test(helperData.phoneNumber)) {
      errors.push('Invalid phone number format');
    }

    if (helperData.experience && helperData.experience.trim().length < 10) {
      errors.push('Experience description must be at least 10 characters long');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async validateHelperAvailability(availability: any): Promise<ValidationResult> {
    const errors: string[] = [];
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    for (const day of days) {
      if (availability[day]) {
        const { start, end } = availability[day];
        if (start && end && start >= end) {
          errors.push(`${day} start time must be before end time`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  sanitizeHelperData(helperData: any): any {
    const sanitized: any = {};
    
    const allowedFields = [
      'name', 'email', 'dob', 'gender', 'languages', 'experience', 
      'achievements', 'address', 'phoneNumber', 'avatar', 'services', 
      'attachments', 'education', 'certifications', 'availability'
    ];

    for (const field of allowedFields) {
      if (helperData[field] !== undefined) {
        sanitized[field] = helperData[field];
      }
    }

    return sanitized;
  }

  async getHelperById(helperId: string): Promise<any> {
    try {
      const helper = await User.findOne({ _id: helperId, role: 'helper' });
      return helper;
    } catch (error) {
      console.error('Error getting helper by ID:', error);
      return null;
    }
  }

  async isHelperVerified(helperId: string): Promise<boolean> {
    try {
      const helper = await User.findById(helperId).select('isVerified');
      return helper?.isVerified || false;
    } catch (error) {
      console.error('Error checking if helper is verified:', error);
      return false;
    }
  }

  async isHelperBlocked(helperId: string): Promise<boolean> {
    try {
      const helper = await User.findById(helperId).select('isBlocked');
      return helper?.isBlocked || false;
    } catch (error) {
      console.error('Error checking if helper is blocked:', error);
      return false;
    }
  }

  async calculateHelperRating(helperId: string): Promise<number> {
    try {
      const helper = await User.findById(helperId).select('rating totalRatings');
      return helper?.rating || 0;
    } catch (error) {
      console.error('Error calculating helper rating:', error);
      return 0;
    }
  }
} 