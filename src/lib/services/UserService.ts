import { UserRepository } from '@/lib/repositories/UserRepository';
import { IUserRepository } from '@/lib/repositories/interfaces';
import { User, IUser } from '@/lib/models/User';
import { SubscriptionPlan } from '@/lib/models/SubscriptionPlan';
import { Order } from '@/lib/models/Order';
import { Types } from 'mongoose';

// DTOs
export interface GetProfileDTO {
  userId: string;
}

export interface UpdateProfileDTO {
  userId: string;
  profileData: ProfileData;
}

export interface ProfileData {
  name?: string;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  languages?: string[];
  address?: {
    houseFlatName?: string;
    locality?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  phoneNumber?: string;
  avatar?: string;
  subscription?: string;
  subscription_start?: Date;
  subscription_end?: Date;
}

export interface GetUsersDTO {
  page?: number;
  limit?: number;
  search?: string;
  role?: 'user' | 'helper' | 'admin';
  status?: 'active' | 'blocked' | 'deleted';
  isVerified?: boolean;
  startDate?: Date;
  endDate?: Date;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetUserDTO {
  userId: string;
}

export interface UpdateUserDTO {
  userId: string;
  userData: Partial<IUser>;
}

export interface ToggleBlockDTO {
  userId: string;
  isBlocked: boolean;
}

export interface DeleteUserDTO {
  userId: string;
  softDelete?: boolean;
}

export interface GetSubscriptionStatusDTO {
  userId: string;
}

export interface UpdateSubscriptionDTO {
  userId: string;
  subscriptionId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface GetUserStatsDTO {
  userId: string;
}

export interface GetUsersStatsDTO {
  filters?: {
    role?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
  };
}

export interface UserSearchDTO {
  query: string;
  filters?: {
    role?: string;
    status?: string;
    isVerified?: boolean;
  };
  page?: number;
  limit?: number;
}

// Result types
export interface ProfileResult {
  success: boolean;
  profile?: any;
  error?: string;
}

export interface UsersResult {
  success: boolean;
  users?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface UserResult {
  success: boolean;
  user?: any;
  error?: string;
}

export interface SubscriptionResult {
  success: boolean;
  subscription?: any;
  error?: string;
}

export interface UserStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

// Service interface
export interface IUserService {
  // Profile Management
  getProfile(data: GetProfileDTO): Promise<ProfileResult>;
  updateProfile(data: UpdateProfileDTO): Promise<ProfileResult>;
  validateProfileData(profileData: ProfileData): Promise<ValidationResult>;
  formatProfileForResponse(user: any): any;

  // User Management (Admin)
  getUsers(data: GetUsersDTO): Promise<UsersResult>;
  getUser(data: GetUserDTO): Promise<UserResult>;
  updateUser(data: UpdateUserDTO): Promise<UserResult>;
  toggleUserBlock(data: ToggleBlockDTO): Promise<UserResult>;
  deleteUser(data: DeleteUserDTO): Promise<UserResult>;
  searchUsers(data: UserSearchDTO): Promise<UsersResult>;

  // Subscription Management
  getSubscriptionStatus(data: GetSubscriptionStatusDTO): Promise<SubscriptionResult>;
  updateSubscription(data: UpdateSubscriptionDTO): Promise<SubscriptionResult>;
  checkSubscriptionExpiry(userId: string): Promise<boolean>;
  validateSubscriptionData(subscriptionData: any): Promise<ValidationResult>;

  // User Statistics
  getUserStats(data: GetUserStatsDTO): Promise<UserStatsResult>;
  getUsersStats(data: GetUsersStatsDTO): Promise<UserStatsResult>;
  getUserActivity(userId: string): Promise<any>;

  // Validation and Utilities
  validateUserData(userData: Partial<IUser>): Promise<ValidationResult>;
  validateEmail(email: string): boolean;
  validatePhoneNumber(phone: string): boolean;
  sanitizeUserData(userData: any): any;
  getUserById(userId: string): Promise<any>;
  isUserBlocked(userId: string): Promise<boolean>;
  isUserVerified(userId: string): Promise<boolean>;
}

// Service implementation
export class UserService implements IUserService {
  private userRepository: IUserRepository;

  constructor(userRepository?: IUserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  // Profile Management
  async getProfile(data: GetProfileDTO): Promise<ProfileResult> {
    try {
      const user = await this.userRepository.findUserById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const formattedProfile = this.formatProfileForResponse(user);
      return { success: true, profile: formattedProfile };
    } catch (error) {
      console.error('Error getting profile:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get profile'
      };
    }
  }

  async updateProfile(data: UpdateProfileDTO): Promise<ProfileResult> {
    try {
      // Validate profile data
      const validation = await this.validateProfileData(data.profileData);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid profile data'
        };
      }

      // Prepare update data
      const updateData: any = {};
      
      if (data.profileData.name !== undefined) updateData.name = data.profileData.name;
      if (data.profileData.dob !== undefined) updateData.dob = data.profileData.dob;
      if (data.profileData.gender !== undefined) updateData.gender = data.profileData.gender;
      if (data.profileData.languages !== undefined) {
        updateData.languages = Array.isArray(data.profileData.languages) 
          ? data.profileData.languages 
          : (data.profileData.languages ? [data.profileData.languages] : []);
      }
      if (data.profileData.address !== undefined) updateData.address = data.profileData.address;
      if (data.profileData.phoneNumber !== undefined) updateData.phoneNumber = data.profileData.phoneNumber;
      if (data.profileData.avatar !== undefined) updateData.avatar = data.profileData.avatar;
      if (data.profileData.subscription !== undefined) updateData.subscription = data.profileData.subscription;
      if (data.profileData.subscription_start !== undefined) updateData.subscription_start = data.profileData.subscription_start;
      if (data.profileData.subscription_end !== undefined) updateData.subscription_end = data.profileData.subscription_end;

      // Update user
      const updatedUser = await this.userRepository.updateUser(data.userId, updateData);
      const formattedProfile = this.formatProfileForResponse(updatedUser);

      return { success: true, profile: formattedProfile };
    } catch (error) {
      console.error('Error updating profile:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update profile'
      };
    }
  }

  async validateProfileData(profileData: ProfileData): Promise<ValidationResult> {
    const errors: string[] = [];

    // Validate name
    if (profileData.name !== undefined && (!profileData.name || profileData.name.trim().length < 2)) {
      errors.push('Name must be at least 2 characters long');
    }

    // Validate email (if provided)
    if (profileData.phoneNumber !== undefined && profileData.phoneNumber && !this.validatePhoneNumber(profileData.phoneNumber)) {
      errors.push('Invalid phone number format');
    }

    // Validate date of birth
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

    // Validate gender
    if (profileData.gender !== undefined && profileData.gender && !['male', 'female', 'other'].includes(profileData.gender)) {
      errors.push('Invalid gender value');
    }

    // Validate languages
    if (profileData.languages !== undefined && profileData.languages) {
      if (!Array.isArray(profileData.languages)) {
        errors.push('Languages must be an array');
      } else if (profileData.languages.some(lang => !lang || lang.trim().length === 0)) {
        errors.push('Languages cannot contain empty values');
      }
    }

    // Validate address
    if (profileData.address !== undefined && profileData.address) {
      const { pincode } = profileData.address;
      if (pincode && !/^\d{6}$/.test(pincode)) {
        errors.push('Pincode must be 6 digits');
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  formatProfileForResponse(user: any): any {
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : null,
      gender: user.gender,
      languages: user.languages || [],
      address: user.address || {
        houseFlatName: '',
        locality: '',
        city: '',
        state: '',
        pincode: ''
      },
      phoneNumber: user.phoneNumber,
      avatar: user.avatar || null,
      subscription: user.subscription || null,
      subscription_start: user.subscription_start || null,
      subscription_end: user.subscription_end || null,
      isBlocked: user.isBlocked || false,
      isVerified: user.isVerified || false,
      wallet: user.wallet || 0,
      rating: user.rating || 0,
      totalRatings: user.totalRatings || 0,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  // User Management (Admin)
  async getUsers(data: GetUsersDTO): Promise<UsersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      // Build query
      let query: any = { isDeleted: false };

      if (data.role) query.role = data.role;
      if (data.status) {
        switch (data.status) {
          case 'active':
            query.isBlocked = false;
            break;
          case 'blocked':
            query.isBlocked = true;
            break;
          case 'deleted':
            query.isDeleted = true;
            break;
        }
      }
      if (data.isVerified !== undefined) query.isVerified = data.isVerified;
      if (data.startDate || data.endDate) {
        query.createdAt = {};
        if (data.startDate) query.createdAt.$gte = data.startDate;
        if (data.endDate) query.createdAt.$lte = data.endDate;
      }
      if (data.search) {
        query.$or = [
          { name: { $regex: data.search, $options: 'i' } },
          { email: { $regex: data.search, $options: 'i' } }
        ];
      }

      // Build sort
      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.name = 1; // Default sort by name
      }

      // Get users and count
      const [users, total] = await Promise.all([
        User.find(query)
          .select('-password -refreshTokens')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(query)
      ]);

      // Format users
      const formattedUsers = users.map(user => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isBlocked: user.isBlocked,
        isVerified: user.isVerified,
        isDeleted: user.isDeleted,
        phoneNumber: user.phoneNumber,
        avatar: user.avatar,
        subscription: user.subscription,
        wallet: user.wallet,
        rating: user.rating,
        totalRatings: user.totalRatings,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }));

      return {
        success: true,
        users: formattedUsers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting users:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get users'
      };
    }
  }

  async getUser(data: GetUserDTO): Promise<UserResult> {
    try {
      const user = await User.findById(data.userId).select('-password -refreshTokens').lean();
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const formattedUser = this.formatProfileForResponse(user);
      return { success: true, user: formattedUser };
    } catch (error) {
      console.error('Error getting user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user'
      };
    }
  }

  async updateUser(data: UpdateUserDTO): Promise<UserResult> {
    try {
      // Validate user data
      const validation = await this.validateUserData(data.userData);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid user data'
        };
      }

      const updatedUser = await this.userRepository.updateUser(data.userId, data.userData);
      const formattedUser = this.formatProfileForResponse(updatedUser);

      return { success: true, user: formattedUser };
    } catch (error) {
      console.error('Error updating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user'
      };
    }
  }

  async toggleUserBlock(data: ToggleBlockDTO): Promise<UserResult> {
    try {
      const user = await User.findByIdAndUpdate(
        data.userId,
        { isBlocked: data.isBlocked },
        { new: true }
      ).select('-password -refreshTokens');

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const formattedUser = this.formatProfileForResponse(user);
      return { success: true, user: formattedUser };
    } catch (error) {
      console.error('Error toggling user block:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle user block'
      };
    }
  }

  async deleteUser(data: DeleteUserDTO): Promise<UserResult> {
    try {
      let user;
      
      if (data.softDelete) {
        // Soft delete
        user = await User.findByIdAndUpdate(
          data.userId,
          { isDeleted: true },
          { new: true }
        ).select('-password -refreshTokens');
      } else {
        // Hard delete
        user = await User.findByIdAndDelete(data.userId);
      }

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      return { 
        success: true, 
        user: { message: `User ${data.softDelete ? 'soft deleted' : 'deleted'} successfully` }
      };
    } catch (error) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete user'
      };
    }
  }

  async searchUsers(data: UserSearchDTO): Promise<UsersResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      // Build search query
      const searchQuery: any = {
        $or: [
          { name: { $regex: data.query, $options: 'i' } },
          { email: { $regex: data.query, $options: 'i' } },
          { phoneNumber: { $regex: data.query, $options: 'i' } }
        ],
        isDeleted: false
      };

      // Apply filters
      if (data.filters?.role) searchQuery.role = data.filters.role;
      if (data.filters?.status) {
        switch (data.filters.status) {
          case 'active':
            searchQuery.isBlocked = false;
            break;
          case 'blocked':
            searchQuery.isBlocked = true;
            break;
        }
      }
      if (data.filters?.isVerified !== undefined) searchQuery.isVerified = data.filters.isVerified;

      // Get users and count
      const [users, total] = await Promise.all([
        User.find(searchQuery)
          .select('-password -refreshTokens')
          .sort({ name: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        User.countDocuments(searchQuery)
      ]);

      // Format users
      const formattedUsers = users.map(user => this.formatProfileForResponse(user));

      return {
        success: true,
        users: formattedUsers,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error searching users:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search users'
      };
    }
  }

  // Subscription Management
  async getSubscriptionStatus(data: GetSubscriptionStatusDTO): Promise<SubscriptionResult> {
    try {
      const user = await User.findById(data.userId).populate('subscription');
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Check if subscription is expired
      const isExpired = await this.checkSubscriptionExpiry(data.userId);
      if (isExpired) {
        return { success: true, subscription: null };
      }

      if (!user.subscription) {
        return { success: true, subscription: null };
      }

      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return { success: true, subscription: null };
      }

      return {
        success: true,
        subscription: {
          id: plan._id,
          name: plan.name,
          service_discount: plan.service_discount,
          wallet_cashback: plan.wallet_cashback,
          valid_until: user.subscription_end
        }
      };
    } catch (error) {
      console.error('Error getting subscription status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get subscription status'
      };
    }
  }

  async updateSubscription(data: UpdateSubscriptionDTO): Promise<SubscriptionResult> {
    try {
      const updateData: any = {};
      
      if (data.subscriptionId !== undefined) {
        updateData.subscription = data.subscriptionId ? new Types.ObjectId(data.subscriptionId) : null;
      }
      if (data.startDate !== undefined) updateData.subscription_start = data.startDate;
      if (data.endDate !== undefined) updateData.subscription_end = data.endDate;

      const user = await this.userRepository.updateUser(data.userId, updateData);
      
      return await this.getSubscriptionStatus({ userId: data.userId });
    } catch (error) {
      console.error('Error updating subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update subscription'
      };
    }
  }

  async checkSubscriptionExpiry(userId: string): Promise<boolean> {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription_end) {
        return false;
      }

      const isExpired = new Date(user.subscription_end) < new Date();
      
      if (isExpired) {
        // Clear expired subscription
        await this.userRepository.updateUser(userId, {
          subscription: null,
          subscription_start: null,
          subscription_end: null
        });
      }

      return isExpired;
    } catch (error) {
      console.error('Error checking subscription expiry:', error);
      return false;
    }
  }

  async validateSubscriptionData(subscriptionData: any): Promise<ValidationResult> {
    const errors: string[] = [];

    if (subscriptionData.startDate && subscriptionData.endDate) {
      const startDate = new Date(subscriptionData.startDate);
      const endDate = new Date(subscriptionData.endDate);
      
      if (startDate >= endDate) {
        errors.push('Start date must be before end date');
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  // User Statistics
  async getUserStats(data: GetUserStatsDTO): Promise<UserStatsResult> {
    try {
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Get user orders
      const orders = await Order.find({ userId: new Types.ObjectId(data.userId) });
      
      const stats = {
        totalOrders: orders.length,
        completedOrders: orders.filter(order => order.status === 'completed').length,
        cancelledOrders: orders.filter(order => order.status === 'cancelled').length,
        totalSpent: orders
          .filter(order => order.status === 'completed')
          .reduce((sum, order) => sum + (order.totalAmount || 0), 0),
        averageOrderValue: orders.length > 0 
          ? orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0) / orders.length 
          : 0,
        walletBalance: user.wallet || 0,
        rating: user.rating || 0,
        totalRatings: user.totalRatings || 0,
        isVerified: user.isVerified || false,
        isBlocked: user.isBlocked || false,
        subscriptionActive: user.subscription && user.subscription_end && new Date(user.subscription_end) > new Date()
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting user stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user stats'
      };
    }
  }

  async getUsersStats(data: GetUsersStatsDTO): Promise<UserStatsResult> {
    try {
      const query: any = { isDeleted: false };
      
      if (data.filters?.role) query.role = data.filters.role;
      if (data.filters?.status) {
        switch (data.filters.status) {
          case 'active':
            query.isBlocked = false;
            break;
          case 'blocked':
            query.isBlocked = true;
            break;
        }
      }
      if (data.filters?.startDate || data.filters?.endDate) {
        query.createdAt = {};
        if (data.filters.startDate) query.createdAt.$gte = data.filters.startDate;
        if (data.filters.endDate) query.createdAt.$lte = data.filters.endDate;
      }

      const [totalUsers, blockedUsers, verifiedHelpers, totalOrders, totalRevenue] = await Promise.all([
        User.countDocuments(query),
        User.countDocuments({ ...query, isBlocked: true }),
        User.countDocuments({ ...query, role: 'helper', isVerified: true }),
        Order.countDocuments(),
        Order.aggregate([
          { $match: { status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ])
      ]);

      const stats = {
        totalUsers,
        blockedUsers,
        activeUsers: totalUsers - blockedUsers,
        verifiedHelpers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        averageOrderValue: totalOrders > 0 ? (totalRevenue[0]?.total || 0) / totalOrders : 0
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting users stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get users stats'
      };
    }
  }

  async getUserActivity(userId: string): Promise<any> {
    try {
      const user = await User.findById(userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const orders = await Order.find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('items.serviceId', 'name');

      const activity = {
        recentOrders: orders.map(order => ({
          id: order._id,
          status: order.status,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
          serviceName: order.items[0]?.serviceId?.name || 'N/A'
        })),
        lastLogin: user.updatedAt,
        accountCreated: user.createdAt,
        totalOrders: orders.length
      };

      return { success: true, activity };
    } catch (error) {
      console.error('Error getting user activity:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user activity'
      };
    }
  }

  // Validation and Utilities
  async validateUserData(userData: Partial<IUser>): Promise<ValidationResult> {
    const errors: string[] = [];

    if (userData.email && !this.validateEmail(userData.email)) {
      errors.push('Invalid email format');
    }

    if (userData.phoneNumber && !this.validatePhoneNumber(userData.phoneNumber)) {
      errors.push('Invalid phone number format');
    }

    if (userData.name && userData.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (userData.role && !['user', 'helper', 'admin'].includes(userData.role)) {
      errors.push('Invalid role');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone);
  }

  sanitizeUserData(userData: any): any {
    const sanitized: any = {};
    
    // Only allow specific fields
    const allowedFields = [
      'name', 'email', 'role', 'dob', 'gender', 'languages', 
      'address', 'phoneNumber', 'avatar', 'subscription', 
      'subscription_start', 'subscription_end', 'isBlocked', 
      'isVerified', 'wallet', 'rating', 'totalRatings'
    ];

    for (const field of allowedFields) {
      if (userData[field] !== undefined) {
        sanitized[field] = userData[field];
      }
    }

    return sanitized;
  }

  async getUserById(userId: string): Promise<any> {
    try {
      return await this.userRepository.findUserById(userId);
    } catch (error) {
      console.error('Error getting user by ID:', error);
      return null;
    }
  }

  async isUserBlocked(userId: string): Promise<boolean> {
    try {
      const user = await User.findById(userId).select('isBlocked');
      return user?.isBlocked || false;
    } catch (error) {
      console.error('Error checking if user is blocked:', error);
      return false;
    }
  }

  async isUserVerified(userId: string): Promise<boolean> {
    try {
      const user = await User.findById(userId).select('isVerified');
      return user?.isVerified || false;
    } catch (error) {
      console.error('Error checking if user is verified:', error);
      return false;
    }
  }
} 