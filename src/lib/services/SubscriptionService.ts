import { SubscriptionPlanRepository } from '@/lib/repositories/SubscriptionPlanRepository';
import { ISubscriptionPlanRepository, IUserRepository } from '@/lib/repositories/interfaces';
import { SubscriptionPlan, ISubscriptionPlan } from '@/lib/models/SubscriptionPlan';
import { User } from '@/lib/models/User';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { WalletService } from '@/lib/services/WalletService';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Types } from 'mongoose';

// DTOs
export interface CreateSubscriptionPlanDTO {
  name: string;
  price: number;
  durationDays: number;
  serviceDiscount: number;
  helperReplacement: boolean;
  refundOnCancel: number;
  exclusiveDeals: boolean;
  walletCashback: number;
  chatFeature: boolean;
  videoCallFeature: boolean;
}

export interface UpdateSubscriptionPlanDTO {
  planId: string;
  planData: Partial<CreateSubscriptionPlanDTO>;
}

export interface GetSubscriptionPlansDTO {
  page?: number;
  limit?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetSubscriptionPlanDTO {
  planId: string;
}

export interface DeleteSubscriptionPlanDTO {
  planId: string;
}

export interface SubscribeUserDTO {
  userId: string;
  planId: string;
  paymentMethod: 'wallet' | 'razorpay';
}

export interface VerifyPaymentDTO {
  userId: string;
  planId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
}

export interface GetUserSubscriptionDTO {
  userId: string;
}

export interface CancelSubscriptionDTO {
  userId: string;
  reason?: string;
}

export interface RenewSubscriptionDTO {
  userId: string;
  planId: string;
  paymentMethod: 'wallet' | 'razorpay';
}

export interface GetSubscriptionStatsDTO {
  planId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface ValidateSubscriptionPlanDTO {
  name?: string;
  price?: number;
  durationDays?: number;
  serviceDiscount?: number;
  refundOnCancel?: number;
  walletCashback?: number;
}

export interface CheckSubscriptionEligibilityDTO {
  userId: string;
  planId: string;
}

export interface CalculateSubscriptionPriceDTO {
  planId: string;
  userId?: string;
  applyDiscount?: boolean;
}

// Result types
export interface SubscriptionPlanResult {
  success: boolean;
  plan?: any;
  error?: string;
}

export interface SubscriptionPlansResult {
  success: boolean;
  plans?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface UserSubscriptionResult {
  success: boolean;
  subscription?: any;
  error?: string;
}

export interface SubscriptionResult {
  success: boolean;
  subscription?: any;
  order?: any;
  error?: string;
}

export interface PaymentVerificationResult {
  success: boolean;
  subscription?: any;
  error?: string;
}

export interface SubscriptionStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
  currentSubscription?: any;
}

export interface PriceCalculationResult {
  success: boolean;
  originalPrice?: number;
  discountedPrice?: number;
  discountAmount?: number;
  cashbackAmount?: number;
  error?: string;
}

// Service interface
export interface ISubscriptionService {
  // Subscription Plan Management
  createSubscriptionPlan(data: CreateSubscriptionPlanDTO): Promise<SubscriptionPlanResult>;
  getSubscriptionPlans(data: GetSubscriptionPlansDTO): Promise<SubscriptionPlansResult>;
  getSubscriptionPlan(data: GetSubscriptionPlanDTO): Promise<SubscriptionPlanResult>;
  updateSubscriptionPlan(data: UpdateSubscriptionPlanDTO): Promise<SubscriptionPlanResult>;
  deleteSubscriptionPlan(data: DeleteSubscriptionPlanDTO): Promise<SubscriptionPlanResult>;

  // User Subscription Management
  subscribeUser(data: SubscribeUserDTO): Promise<SubscriptionResult>;
  verifyPayment(data: VerifyPaymentDTO): Promise<PaymentVerificationResult>;
  getUserSubscription(data: GetUserSubscriptionDTO): Promise<UserSubscriptionResult>;
  cancelSubscription(data: CancelSubscriptionDTO): Promise<UserSubscriptionResult>;
  renewSubscription(data: RenewSubscriptionDTO): Promise<SubscriptionResult>;
  checkSubscriptionStatus(userId: string): Promise<UserSubscriptionResult>;

  // Subscription Lifecycle
  activateSubscription(userId: string, planId: string, startDate?: Date): Promise<UserSubscriptionResult>;
  deactivateSubscription(userId: string): Promise<UserSubscriptionResult>;
  extendSubscription(userId: string, additionalDays: number): Promise<UserSubscriptionResult>;
  processSubscriptionExpiry(): Promise<void>;

  // Validation and Eligibility
  validateSubscriptionPlan(data: ValidateSubscriptionPlanDTO): Promise<ValidationResult>;
  checkSubscriptionEligibility(data: CheckSubscriptionEligibilityDTO): Promise<EligibilityResult>;
  calculateSubscriptionPrice(data: CalculateSubscriptionPriceDTO): Promise<PriceCalculationResult>;

  // Statistics
  getSubscriptionStats(data: GetSubscriptionStatsDTO): Promise<SubscriptionStatsResult>;
  getSubscriptionPlansStats(): Promise<SubscriptionStatsResult>;

  // Utilities
  formatSubscriptionPlanForResponse(plan: any): any;
  formatUserSubscriptionForResponse(subscription: any): any;
  sanitizeSubscriptionPlanData(data: any): any;
  getSubscriptionPlanById(planId: string): Promise<any>;
  isSubscriptionActive(userId: string): Promise<boolean>;
  getActiveSubscriptions(): Promise<any[]>;
  getExpiredSubscriptions(): Promise<any[]>;
}

// Service implementation
export class SubscriptionService implements ISubscriptionService {
  private subscriptionPlanRepository: ISubscriptionPlanRepository;
  private userRepository: IUserRepository;
  private walletService: WalletService;
  private razorpay: Razorpay;

  constructor(
    subscriptionPlanRepository?: ISubscriptionPlanRepository,
    userRepository?: IUserRepository,
    walletService?: WalletService
  ) {
    this.subscriptionPlanRepository = subscriptionPlanRepository || new SubscriptionPlanRepository();
    this.userRepository = userRepository || new UserRepository();
    this.walletService = walletService || new WalletService();
    
    // Initialize Razorpay
    this.razorpay = new Razorpay({
      key_id: 'rzp_test_i9izUUefx8Qaog',
      key_secret: 'n9lKsQsltI1L7M2vW6aypFQI'
    });
  }

  // Subscription Plan Management
  async createSubscriptionPlan(data: CreateSubscriptionPlanDTO): Promise<SubscriptionPlanResult> {
    try {
      const validation = await this.validateSubscriptionPlan(data);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid subscription plan data'
        };
      }

      // Prevent duplicate plan names (case-insensitive)
      const existing = await SubscriptionPlan.findOne({ name: { $regex: `^${data.name}$`, $options: 'i' } });
      if (existing) {
        return {
          success: false,
          error: 'A subscription plan with this name already exists.'
        };
      }

      const planData: Partial<ISubscriptionPlan> = {
        name: data.name,
        price: data.price,
        duration_days: data.durationDays,
        service_discount: data.serviceDiscount,
        helper_replacement: data.helperReplacement,
        refund_on_cancel: data.refundOnCancel,
        exclusive_deals: data.exclusiveDeals,
        wallet_cashback: data.walletCashback,
        chat_feature: data.chatFeature,
        video_call_feature: data.videoCallFeature
      };

      const plan = await this.subscriptionPlanRepository.create(planData);
      const formattedPlan = this.formatSubscriptionPlanForResponse(plan);

      return { success: true, plan: formattedPlan };
    } catch (error) {
      console.error('Error creating subscription plan:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create subscription plan'
      };
    }
  }

  async getSubscriptionPlans(data: GetSubscriptionPlansDTO): Promise<SubscriptionPlansResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      let query: any = {};

      if (data.search) {
        query.name = { $regex: data.search, $options: 'i' };
      }

      if (data.minPrice !== undefined || data.maxPrice !== undefined) {
        query.price = {};
        if (data.minPrice !== undefined) query.price.$gte = data.minPrice;
        if (data.maxPrice !== undefined) query.price.$lte = data.maxPrice;
      }

      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.created_at = -1;
      }

      const [plans, total] = await Promise.all([
        SubscriptionPlan.find(query)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        SubscriptionPlan.countDocuments(query)
      ]);

      const formattedPlans = plans.map(plan => this.formatSubscriptionPlanForResponse(plan));

      return {
        success: true,
        plans: formattedPlans,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting subscription plans:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get subscription plans'
      };
    }
  }

  async getSubscriptionPlan(data: GetSubscriptionPlanDTO): Promise<SubscriptionPlanResult> {
    try {
      const plan = await this.subscriptionPlanRepository.getById(data.planId);
      
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const formattedPlan = this.formatSubscriptionPlanForResponse(plan);
      return { success: true, plan: formattedPlan };
    } catch (error) {
      console.error('Error getting subscription plan:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get subscription plan'
      };
    }
  }

  async updateSubscriptionPlan(data: UpdateSubscriptionPlanDTO): Promise<SubscriptionPlanResult> {
    try {
      if (data.planData) {
        const validation = await this.validateSubscriptionPlan(data.planData);
        if (!validation.valid) {
          return { 
            success: false, 
            error: validation.errors?.join(', ') || 'Invalid subscription plan data'
          };
        }
        // Prevent duplicate plan names (case-insensitive) when updating name
        if (data.planData.name !== undefined) {
          const existing = await SubscriptionPlan.findOne({
            name: { $regex: `^${data.planData.name}$`, $options: 'i' },
            _id: { $ne: data.planId }
          });
          if (existing) {
            return {
              success: false,
              error: 'A subscription plan with this name already exists.'
            };
          }
        }
      }

      const updateData: Partial<ISubscriptionPlan> = {};
      
      if (data.planData.name !== undefined) updateData.name = data.planData.name;
      if (data.planData.price !== undefined) updateData.price = data.planData.price;
      if (data.planData.durationDays !== undefined) updateData.duration_days = data.planData.durationDays;
      if (data.planData.serviceDiscount !== undefined) updateData.service_discount = data.planData.serviceDiscount;
      if (data.planData.helperReplacement !== undefined) updateData.helper_replacement = data.planData.helperReplacement;
      if (data.planData.refundOnCancel !== undefined) updateData.refund_on_cancel = data.planData.refundOnCancel;
      if (data.planData.exclusiveDeals !== undefined) updateData.exclusive_deals = data.planData.exclusiveDeals;
      if (data.planData.walletCashback !== undefined) updateData.wallet_cashback = data.planData.walletCashback;
      if (data.planData.chatFeature !== undefined) updateData.chat_feature = data.planData.chatFeature;
      if (data.planData.videoCallFeature !== undefined) updateData.video_call_feature = data.planData.videoCallFeature;

      const plan = await this.subscriptionPlanRepository.updateById(data.planId, updateData);
      
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const formattedPlan = this.formatSubscriptionPlanForResponse(plan);
      return { success: true, plan: formattedPlan };
    } catch (error) {
      console.error('Error updating subscription plan:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update subscription plan'
      };
    }
  }

  async deleteSubscriptionPlan(data: DeleteSubscriptionPlanDTO): Promise<SubscriptionPlanResult> {
    try {
      const plan = await this.subscriptionPlanRepository.deleteById(data.planId);
      
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const formattedPlan = this.formatSubscriptionPlanForResponse(plan);
      return { success: true, plan: formattedPlan };
    } catch (error) {
      console.error('Error deleting subscription plan:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete subscription plan'
      };
    }
  }

  // User Subscription Management
  async subscribeUser(data: SubscribeUserDTO): Promise<SubscriptionResult> {
    try {
      console.log('Starting subscription process for user:', data.userId, 'plan:', data.planId);
      
      const eligibility = await this.checkSubscriptionEligibility({
        userId: data.userId,
        planId: data.planId
      });

      console.log('Eligibility check result:', eligibility);

      if (!eligibility.eligible) {
        return { success: false, error: eligibility.reason || 'Not eligible for subscription' };
      }

      const [plan, user] = await Promise.all([
        this.getSubscriptionPlanById(data.planId),
        this.userRepository.findUserById(data.userId)
      ]);

      console.log('Plan found:', !!plan, 'User found:', !!user);

      if (!plan) {
        return { success: false, error: 'Invalid subscription plan' };
      }

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Cancel current subscription if exists (no refund)
      if (eligibility.currentSubscription) {
        console.log('Cancelling current subscription');
        await this.deactivateSubscription(data.userId);
      }

      if (data.paymentMethod === 'wallet') {
        console.log('Processing wallet payment, user wallet:', user.wallet, 'plan price:', plan.price);
        
        if (user.wallet < plan.price) {
          return { success: false, error: 'Insufficient wallet balance' };
        }

        // Activate new subscription
        console.log('Activating new subscription');
        let subscription;
        try {
          subscription = await this.activateSubscription(data.userId, data.planId);
          
          if (!subscription.success) {
            console.error('Failed to activate subscription:', subscription.error);
            return { success: false, error: subscription.error || 'Failed to activate subscription' };
          }
        } catch (activationError) {
          console.error('Subscription activation failed:', activationError);
          return {
            success: false,
            error: `Subscription activation failed: ${activationError instanceof Error ? activationError.message : 'Unknown activation error'}`
          };
        }

        // Deduct full payment
        const cashbackAmount = plan.wallet_cashback > 0 ? (plan.price * plan.wallet_cashback) / 100 : 0;
        const netDeduction = plan.price - cashbackAmount;

        console.log('Deducting from wallet:', netDeduction);

        try {
          await this.walletService.deductFunds({
            userId: data.userId,
            amount: netDeduction,
            description: `Subscription payment for ${plan.name}`
          });

          return { success: true, subscription: subscription.subscription };
        } catch (walletError) {
          console.error('Wallet deduction failed:', walletError);
          // Rollback subscription activation
          await this.deactivateSubscription(data.userId);
          return {
            success: false,
            error: `Wallet payment failed: ${walletError instanceof Error ? walletError.message : 'Unknown wallet error'}`
          };
        }
      } else {
        // Create Razorpay order for full amount
        console.log('Creating Razorpay order for amount:', plan.price);
        
        try {
          const shortReceipt = `sub_${user._id.toString().slice(-6)}_${Date.now().toString().slice(-6)}`;
          console.log('Creating order with receipt:', shortReceipt);
          
          const order = await this.razorpay.orders.create({
            amount: plan.price * 100,
            currency: 'INR',
            receipt: shortReceipt
          });

          console.log('Razorpay order created successfully:', order.id);

          return {
            success: true,
            order,
            subscription: null
          };
        } catch (razorpayError) {
          console.error('Razorpay order creation failed:', razorpayError);
          return {
            success: false,
            error: `Payment gateway error: ${razorpayError instanceof Error ? razorpayError.message : 'Unknown payment error'}`
          };
        }
      }
    } catch (error) {
      console.error('Error in subscribeUser:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to subscribe user'
      };
    }
  }

  async verifyPayment(data: VerifyPaymentDTO): Promise<PaymentVerificationResult> {
    try {
      const body = data.razorpayOrderId + "|" + data.razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', 'n9lKsQsltI1L7M2vW6aypFQI')
        .update(body.toString())
        .digest('hex');

      if (expectedSignature !== data.razorpaySignature) {
        return { success: false, error: 'Invalid payment signature' };
      }

      const plan = await this.getSubscriptionPlanById(data.planId);
      if (!plan) {
        return { success: false, error: 'Invalid subscription plan' };
      }

      const subscription = await this.activateSubscription(data.userId, data.planId);
      
      if (!subscription.success) {
        return { success: false, error: subscription.error || 'Failed to activate subscription' };
      }

      if (plan.wallet_cashback > 0) {
        const cashbackAmount = (plan.price * plan.wallet_cashback) / 100;
        await this.walletService.addFunds({
          userId: data.userId,
          amount: cashbackAmount,
          description: `Cashback for ${plan.name} subscription`
        });
      }

      return { success: true, subscription: subscription.subscription };
    } catch (error) {
      console.error('Error verifying payment:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify payment'
      };
    }
  }

  async getUserSubscription(data: GetUserSubscriptionDTO): Promise<UserSubscriptionResult> {
    try {
      const user = await User.findById(data.userId).populate('subscription');
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      if (!user.subscription) {
        return { success: true, subscription: null };
      }

      if (user.subscription_end && new Date(user.subscription_end) < new Date()) {
        await this.deactivateSubscription(data.userId);
        return { success: true, subscription: null };
      }

      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return { success: true, subscription: null };
      }

      const subscription = this.formatUserSubscriptionForResponse({
        plan,
        subscription_start: user.subscription_start,
        subscription_end: user.subscription_end
      });

      return { success: true, subscription };
    } catch (error) {
      console.error('Error getting user subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user subscription'
      };
    }
  }

  async cancelSubscription(data: CancelSubscriptionDTO): Promise<UserSubscriptionResult> {
    try {
      const user = await User.findById(data.userId);
      if (!user || !user.subscription) {
        return { success: false, error: 'No active subscription found' };
      }

      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const daysRemaining = Math.max(0, Math.ceil((user.subscription_end.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
      const refundAmount = (plan.price / plan.duration_days) * daysRemaining * (plan.refund_on_cancel / 100);

      await this.deactivateSubscription(data.userId);

      if (refundAmount > 0) {
        await this.walletService.addFunds({
          userId: data.userId,
          amount: refundAmount,
          description: `Refund for cancelled ${plan.name} subscription`
        });
      }

      return { success: true, subscription: null };
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to cancel subscription'
      };
    }
  }

  async renewSubscription(data: RenewSubscriptionDTO): Promise<SubscriptionResult> {
    try {
      const currentSubscription = await this.getUserSubscription({ userId: data.userId });
      if (currentSubscription.success && currentSubscription.subscription) {
        await this.cancelSubscription({ userId: data.userId });
      }

      return this.subscribeUser({
        userId: data.userId,
        planId: data.planId,
        paymentMethod: data.paymentMethod
      });
    } catch (error) {
      console.error('Error renewing subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to renew subscription'
      };
    }
  }

  async checkSubscriptionStatus(userId: string): Promise<UserSubscriptionResult> {
    return this.getUserSubscription({ userId });
  }

  // Subscription Lifecycle
  async activateSubscription(userId: string, planId: string, startDate?: Date): Promise<UserSubscriptionResult> {
    try {
      const plan = await this.getSubscriptionPlanById(planId);
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const subscriptionStart = startDate || new Date();
      const subscriptionEnd = new Date(subscriptionStart.getTime() + plan.duration_days * 24 * 60 * 60 * 1000);

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId },
        {
          $set: {
            subscription: new Types.ObjectId(planId),
            subscription_start: subscriptionStart,
            subscription_end: subscriptionEnd
          }
        },
        { new: true }
      );

      if (!updatedUser) {
        return { success: false, error: 'Failed to activate subscription' };
      }

      const subscription = this.formatUserSubscriptionForResponse({
        plan,
        subscription_start: subscriptionStart,
        subscription_end: subscriptionEnd
      });

      return { success: true, subscription };
    } catch (error) {
      console.error('Error activating subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to activate subscription'
      };
    }
  }

  async deactivateSubscription(userId: string): Promise<UserSubscriptionResult> {
    try {
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId },
        {
          $set: {
            subscription: null,
            subscription_start: null,
            subscription_end: null
          }
        },
        { new: true }
      );

      if (!updatedUser) {
        return { success: false, error: 'Failed to deactivate subscription' };
      }

      return { success: true, subscription: null };
    } catch (error) {
      console.error('Error deactivating subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to deactivate subscription'
      };
    }
  }

  async extendSubscription(userId: string, additionalDays: number): Promise<UserSubscriptionResult> {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription_end) {
        return { success: false, error: 'No active subscription found' };
      }

      const newEndDate = new Date(user.subscription_end.getTime() + additionalDays * 24 * 60 * 60 * 1000);

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId },
        { $set: { subscription_end: newEndDate } },
        { new: true }
      );

      if (!updatedUser) {
        return { success: false, error: 'Failed to extend subscription' };
      }

      const plan = await SubscriptionPlan.findById(user.subscription);
      const subscription = this.formatUserSubscriptionForResponse({
        plan,
        subscription_start: user.subscription_start,
        subscription_end: newEndDate
      });

      return { success: true, subscription };
    } catch (error) {
      console.error('Error extending subscription:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to extend subscription'
      };
    }
  }

  async processSubscriptionExpiry(): Promise<void> {
    try {
      const expiredSubscriptions = await User.find({
        subscription: { $ne: null },
        subscription_end: { $lt: new Date() }
      });

      for (const user of expiredSubscriptions) {
        await this.deactivateSubscription(user._id.toString());
      }

      console.log(`Processed ${expiredSubscriptions.length} expired subscriptions`);
    } catch (error) {
      console.error('Error processing subscription expiry:', error);
    }
  }

  // Validation and Eligibility
  async validateSubscriptionPlan(data: ValidateSubscriptionPlanDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    if (data.name !== undefined && (!data.name || data.name.trim().length < 3)) {
      errors.push('Plan name must be at least 3 characters long');
    }

    if (data.price !== undefined && data.price <= 0) {
      errors.push('Price must be greater than 0');
    }

    if (data.durationDays !== undefined && data.durationDays <= 0) {
      errors.push('Duration must be greater than 0 days');
    }

    if (data.serviceDiscount !== undefined && (data.serviceDiscount < 0 || data.serviceDiscount > 100)) {
      errors.push('Service discount must be between 0 and 100');
    }

    if (data.refundOnCancel !== undefined && (data.refundOnCancel < 0 || data.refundOnCancel > 100)) {
      errors.push('Refund percentage must be between 0 and 100');
    }

    if (data.walletCashback !== undefined && (data.walletCashback < 0 || data.walletCashback > 100)) {
      errors.push('Wallet cashback must be between 0 and 100');
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async checkSubscriptionEligibility(data: CheckSubscriptionEligibilityDTO): Promise<EligibilityResult> {
    try {
      const user = await User.findById(data.userId);
      if (!user) {
        return { eligible: false, reason: 'User not found' };
      }

      const plan = await this.getSubscriptionPlanById(data.planId);
      if (!plan) {
        return { eligible: false, reason: 'Invalid subscription plan' };
      }

      // Check if user is trying to subscribe to the same plan they already have
      if (user.subscription && user.subscription.toString() === data.planId) {
        return {
          eligible: false,
          reason: 'You are already subscribed to this plan',
          currentSubscription: {
            planId: user.subscription,
            endDate: user.subscription_end
          }
        };
      }

      // Allow users to change their subscription even if they have an active one
      return { 
        eligible: true,
        currentSubscription: user.subscription ? {
          planId: user.subscription,
          endDate: user.subscription_end
        } : undefined
      };
    } catch (error) {
      console.error('Error checking subscription eligibility:', error);
      return { eligible: false, reason: 'Failed to check eligibility' };
    }
  }

  async calculateSubscriptionPrice(data: CalculateSubscriptionPriceDTO): Promise<PriceCalculationResult> {
    try {
      const plan = await this.getSubscriptionPlanById(data.planId);
      if (!plan) {
        return { success: false, error: 'Subscription plan not found' };
      }

      const originalPrice = plan.price;
      let discountedPrice = originalPrice;
      let discountAmount = 0;
      let cashbackAmount = 0;

      if (data.applyDiscount && plan.service_discount > 0) {
        discountAmount = (originalPrice * plan.service_discount) / 100;
        discountedPrice = originalPrice - discountAmount;
      }

      if (plan.wallet_cashback > 0) {
        cashbackAmount = (originalPrice * plan.wallet_cashback) / 100;
      }

      return {
        success: true,
        originalPrice,
        discountedPrice,
        discountAmount,
        cashbackAmount
      };
    } catch (error) {
      console.error('Error calculating subscription price:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to calculate price'
      };
    }
  }

  // Statistics
  async getSubscriptionStats(data: GetSubscriptionStatsDTO): Promise<SubscriptionStatsResult> {
    try {
      let query: any = { subscription: { $ne: null } };

      if (data.planId) {
        query.subscription = new Types.ObjectId(data.planId);
      }

      if (data.startDate || data.endDate) {
        query.subscription_start = {};
        if (data.startDate) query.subscription_start.$gte = data.startDate;
        if (data.endDate) query.subscription_start.$lte = data.endDate;
      }

      const [totalSubscriptions, activeSubscriptions, expiredSubscriptions] = await Promise.all([
        User.countDocuments(query),
        User.countDocuments({
          ...query,
          subscription_end: { $gt: new Date() }
        }),
        User.countDocuments({
          ...query,
          subscription_end: { $lt: new Date() }
        })
      ]);

      const stats = {
        totalSubscriptions,
        activeSubscriptions,
        expiredSubscriptions,
        upcomingExpirations: await User.countDocuments({
          subscription: { $ne: null },
          subscription_end: {
            $gt: new Date(),
            $lt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          }
        })
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting subscription stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get subscription stats'
      };
    }
  }

  async getSubscriptionPlansStats(): Promise<SubscriptionStatsResult> {
    try {
      const totalPlans = await SubscriptionPlan.countDocuments();
      const activePlans = await SubscriptionPlan.countDocuments();

      const stats = {
        totalPlans,
        activePlans,
        averagePrice: await SubscriptionPlan.aggregate([
          { $group: { _id: null, avgPrice: { $avg: '$price' } } }
        ]).then(result => result[0]?.avgPrice || 0)
      };

      return { success: true, stats };
    } catch (error) {
      console.error('Error getting subscription plans stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get subscription plans stats'
      };
    }
  }

  // Utilities
  formatSubscriptionPlanForResponse(plan: any): any {
    return {
      _id: plan._id,
      name: plan.name,
      price: plan.price,
      durationDays: plan.duration_days,
      serviceDiscount: plan.service_discount,
      helperReplacement: plan.helper_replacement,
      refundOnCancel: plan.refund_on_cancel,
      exclusiveDeals: plan.exclusive_deals,
      walletCashback: plan.wallet_cashback,
      chatFeature: plan.chat_feature,
      videoCallFeature: plan.video_call_feature,
      createdAt: plan.created_at
    };
  }

  formatUserSubscriptionForResponse(subscription: any): any {
    return {
      id: subscription.plan._id,
      name: subscription.plan.name,
      serviceDiscount: subscription.plan.service_discount,
      helperReplacement: subscription.plan.helper_replacement,
      refundOnCancel: subscription.plan.refund_on_cancel,
      exclusiveDeals: subscription.plan.exclusive_deals,
      walletCashback: subscription.plan.wallet_cashback,
      chatFeature: subscription.plan.chat_feature,
      videoCallFeature: subscription.plan.video_call_feature,
      validUntil: subscription.subscription_end,
      startDate: subscription.subscription_start,
      isActive: new Date() <= subscription.subscription_end
    };
  }

  sanitizeSubscriptionPlanData(data: any): any {
    const sanitized: any = {};
    
    const allowedFields = [
      'name', 'price', 'durationDays', 'serviceDiscount', 'helperReplacement',
      'refundOnCancel', 'exclusiveDeals', 'walletCashback', 'chatFeature', 'videoCallFeature'
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        sanitized[field] = data[field];
      }
    }

    return sanitized;
  }

  async getSubscriptionPlanById(planId: string): Promise<any> {
    try {
      return await SubscriptionPlan.findById(planId);
    } catch (error) {
      console.error('Error getting subscription plan by ID:', error);
      return null;
    }
  }

  async isSubscriptionActive(userId: string): Promise<boolean> {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription_end) return false;

      return new Date() <= user.subscription_end;
    } catch (error) {
      console.error('Error checking if subscription is active:', error);
      return false;
    }
  }

  async getActiveSubscriptions(): Promise<any[]> {
    try {
      return await User.find({
        subscription: { $ne: null },
        subscription_end: { $gt: new Date() }
      }).populate('subscription');
    } catch (error) {
      console.error('Error getting active subscriptions:', error);
      return [];
    }
  }

  async getExpiredSubscriptions(): Promise<any[]> {
    try {
      return await User.find({
        subscription: { $ne: null },
        subscription_end: { $lt: new Date() }
      }).populate('subscription');
    } catch (error) {
      console.error('Error getting expired subscriptions:', error);
      return [];
    }
  }

  // Check if user has chat feature enabled
  async hasChatFeature(userId: string): Promise<boolean> {
    try {
      // Get user with subscription details
      const user = await User.findById(userId);
      if (!user) {
        return false;
      }

      // Check if user has an active subscription
      if (!user.subscription || !user.subscription_end) {
        return false;
      }

      // Check if subscription is still active
      const now = new Date();
      const subscriptionEnd = new Date(user.subscription_end);
      
      if (subscriptionEnd < now) {
        return false;
      }

      // Get the subscription plan to check features
      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return false;
      }

      return plan.chat_feature === true;
    } catch (error) {
      console.error('Error checking chat feature:', error);
      return false;
    }
  }

  // Get user's subscription details
  async getUserSubscriptionDetails(userId: string) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription) {
        return null;
      }

      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return null;
      }

      return {
        user,
        plan,
        isActive: new Date() <= new Date(user.subscription_end)
      };
    } catch (error) {
      console.error('Error getting user subscription:', error);
      return null;
    }
  }

  // Check if user has any specific feature
  async hasFeature(userId: string, feature: string): Promise<boolean> {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription || !user.subscription_end) {
        return false;
      }

      // Check if subscription is still active
      const now = new Date();
      const subscriptionEnd = new Date(user.subscription_end);
      
      if (subscriptionEnd < now) {
        return false;
      }

      // Get the subscription plan to check features
      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return false;
      }

      return plan[feature] === true;
    } catch (error) {
      console.error(`Error checking feature ${feature}:`, error);
      return false;
    }
  }

  // Get all active features for user
  async getUserFeatures(userId: string): Promise<string[]> {
    try {
      const user = await User.findById(userId);
      if (!user || !user.subscription || !user.subscription_end) {
        return [];
      }

      // Check if subscription is still active
      const now = new Date();
      const subscriptionEnd = new Date(user.subscription_end);
      
      if (subscriptionEnd < now) {
        return [];
      }

      // Get the subscription plan to check features
      const plan = await SubscriptionPlan.findById(user.subscription);
      if (!plan) {
        return [];
      }

      const features: string[] = [];
      
      // Check all possible features
      const possibleFeatures = [
        'chat_feature',
        'video_call_feature',
        'exclusive_deals',
        'helper_replacement',
        'wallet_cashback'
      ];

      possibleFeatures.forEach(feature => {
        if (plan[feature] === true) {
          features.push(feature);
        }
      });

      return features;
    } catch (error) {
      console.error('Error getting user features:', error);
      return [];
    }
  }
} 