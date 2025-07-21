import { OrderRepository } from '@/lib/repositories/OrderRepository';
import { CartRepository } from '@/lib/repositories/CartRepository';
import { WalletTransactionRepository } from '@/lib/repositories/WalletTransactionRepository';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { 
  IOrderRepository, 
  ICartRepository, 
  IWalletTransactionRepository, 
  IUserRepository 
} from '@/lib/repositories/interfaces';
import { IOrder, IOrderItem, IAddress, Order } from '@/lib/models/Order';
import { Types } from 'mongoose';
import { User } from '@/lib/models/User';
import { SubscriptionPlan } from '@/lib/models/SubscriptionPlan';
import { Cart } from '@/lib/models/Cart';
import Razorpay from 'razorpay';
import dbConnect from '@/lib/db';
import mongoose from 'mongoose';

// DTOs
export interface CreateOrderDTO {
  userId: string;
  items: Array<{
    serviceId: string;
    helperId: string;
    quantity: number;
    price: number;
    date: Date;
    timeSlot: 'morning' | 'afternoon';
  }>;
  address: IAddress;
  paymentMethod: 'razorpay' | 'upi' | 'cod' | 'wallet';
  couponCode?: string;
  subscriptionPlanId?: string;
  walletCashbackAmount?: number;
  paymentId?: string;
  orderId?: string;
  signature?: string;
}

export interface UpdateOrderDTO {
  status?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus?: 'pending' | 'completed' | 'failed';
  paymentDetails?: {
    razorpayOrderId?: string;
    paymentId?: string;
    signature?: string;
  };
  paymentMethod?: string;
}

export interface ReplaceHelperDTO {
  orderId: string;
  itemIdx: number;
  newHelperId: string;
  userId: string;
}

export interface CancelOrderDTO {
  orderId: string;
  userId: string;
}

export interface OrderFilters {
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
}

export interface OrderPagination {
  page: number;
  limit: number;
}

// Result types
export interface OrderResult {
  success: boolean;
  order?: any;
  error?: string;
}

export interface OrdersResult {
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

export interface CancelOrderResult {
  success: boolean;
  message?: string;
  refunded?: boolean;
  refundAmount?: number;
  error?: string;
}

export interface ReplaceHelperResult {
  success: boolean;
  error?: string;
}

export interface PaymentDetails {
  razorpayOrderId?: string;
  paymentId?: string;
  signature?: string;
}

export interface SalesFilters {
  startDate?: Date;
  endDate?: Date;
  status?: string;
  paymentStatus?: string;
}

export interface SalesItem {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  helperName: string;
  quantity: number;
  actualPrice: number;
  regularPrice: number;
  discount: number;
  totalPrice: number;
  helperEarnings: number;
  orderDate: string;
  status: string;
  paymentStatus: string;
}

export interface SalesSummary {
  totalSales: number;
  totalDiscounts: number;
  totalHelperEarnings: number;
  totalOrders: number;
  averageOrderValue: number;
}

export interface SalesResult {
  success: boolean;
  sales?: SalesItem[];
  summary?: SalesSummary;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

// Service interface
export interface IOrderService {
  createOrder(data: CreateOrderDTO): Promise<OrderResult>;
  createOrderWithTransaction(data: CreateOrderDTO): Promise<OrderResult>;
  getOrders(userId?: string, filters?: OrderFilters, pagination?: OrderPagination): Promise<OrdersResult>;
  getOrderById(orderId: string, userId?: string): Promise<OrderResult>;
  updateOrder(orderId: string, data: UpdateOrderDTO): Promise<OrderResult>;
  cancelOrder(data: CancelOrderDTO): Promise<CancelOrderResult>;
  replaceHelper(data: ReplaceHelperDTO): Promise<ReplaceHelperResult>;
  getOrdersByHelper(helperId: string): Promise<OrdersResult>;
  calculateOrderTotal(items: CreateOrderDTO['items']): number;
  validateOrderCreation(data: CreateOrderDTO): Promise<{ valid: boolean; error?: string }>;
  processPaymentRefund(orderId: string, userId: string): Promise<{ success: boolean; refundAmount?: number; error?: string }>;
  clearUserCart(userId: string): Promise<void>;
  getOrdersForAdmin(pagination?: OrderPagination): Promise<OrdersResult>;
  getSalesForAdmin(filters?: SalesFilters, pagination?: OrderPagination): Promise<SalesResult>;
}

// Service implementation
export class OrderService implements IOrderService {
  private orderRepository: IOrderRepository;
  private cartRepository: ICartRepository;
  private walletTransactionRepository: IWalletTransactionRepository;
  private userRepository: IUserRepository;
  private razorpay: Razorpay;

  constructor(
    orderRepository?: IOrderRepository,
    cartRepository?: ICartRepository,
    walletTransactionRepository?: IWalletTransactionRepository,
    userRepository?: IUserRepository
  ) {
    this.orderRepository = orderRepository || new OrderRepository();
    this.cartRepository = cartRepository || new CartRepository();
    this.walletTransactionRepository = walletTransactionRepository || new WalletTransactionRepository();
    this.userRepository = userRepository || new UserRepository();
    this.razorpay = new Razorpay({
      key_id: 'rzp_test_i9izUUefx8Qaog',
      key_secret: 'n9lKsQsltI1L7M2vW6aypFQI'
    });
  }

  async createOrder(data: CreateOrderDTO): Promise<OrderResult> {
    try {
      // Validate order data
      const validation = await this.validateOrderCreation(data);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      // Get user
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Get subscription plan if provided
      let subscriptionPlan = null;
      if (data.subscriptionPlanId) {
        subscriptionPlan = await SubscriptionPlan.findById(data.subscriptionPlanId);
      }

      // Calculate total amount
      const totalAmount = this.calculateOrderTotal(data.items);

      // CRITICAL: Enhanced duplicate prevention - check for ANY recent orders with same items
      const existingOrder = await Order.findOne({
        userId: new Types.ObjectId(data.userId),
        totalAmount: totalAmount,
        'items.serviceId': { $in: data.items.map(item => new Types.ObjectId(item.serviceId)) },
        'items.helperId': { $in: data.items.map(item => new Types.ObjectId(item.helperId)) },
        createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) } // Last 2 minutes - strict
      });

      if (existingOrder) {
        console.log('[OrderService] DUPLICATE PREVENTION: Existing order found:', { 
          orderId: existingOrder._id,
          status: existingOrder.status,
          paymentStatus: existingOrder.paymentStatus,
          createdAt: existingOrder.createdAt,
          timeDiff: Date.now() - existingOrder.createdAt.getTime()
        });
        return { success: false, error: 'Order already being processed' };
      }

      // Prepare payment details
      let paymentDetails: PaymentDetails | undefined;
      if (data.paymentMethod === 'razorpay' && data.paymentId && data.orderId && data.signature) {
        paymentDetails = {
          razorpayOrderId: data.orderId,
          paymentId: data.paymentId,
          signature: data.signature
        };
      }

      // Create order
      const order = await this.orderRepository.create({
        userId: new Types.ObjectId(data.userId),
        items: data.items.map(item => ({
          ...item,
          serviceId: new Types.ObjectId(item.serviceId),
          helperId: new Types.ObjectId(item.helperId),
          price: Number(item.price)
        })),
        totalAmount,
        status: data.paymentMethod === 'razorpay' ? 'pending' : 'confirmed',
        address: data.address,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'razorpay' ? 'pending' : 'completed',
        paymentDetails,
        couponCode: data.couponCode,
        subscriptionPlanId: subscriptionPlan?._id
      });

      // Process wallet cashback if applicable
      if (data.paymentMethod === 'wallet' && subscriptionPlan && subscriptionPlan.wallet_cashback > 0 && data.walletCashbackAmount && data.walletCashbackAmount > 0) {
        await this.processWalletCashback(user._id.toString(), totalAmount, subscriptionPlan, order._id);
      }

      // Clear user cart
      await this.clearUserCart(data.userId);

      return {
        success: true,
        order: {
          _id: order._id,
          status: order.status,
          paymentStatus: order.paymentStatus
        }
      };
    } catch (error) {
      console.error('Error creating order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order'
      };
    }
  }

  async createOrderWithTransaction(data: CreateOrderDTO): Promise<OrderResult> {
    console.log('[OrderService] Starting createOrderWithTransaction');
    await dbConnect();
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      console.log('[OrderService] Starting transaction for order creation:', { userId: data.userId });

      // Validate order data
      const validation = await this.validateOrderCreation(data);
      if (!validation.valid) {
        console.log('[OrderService] Validation failed:', validation.error);
        const error: any = new Error(validation.error);
        error.code = 400;
        throw error;
      }

      // Get user
      console.log('[OrderService] Looking up user:', { userId: data.userId });
      const user = await User.findById(data.userId).session(session);
      if (!user) {
        console.log('[OrderService] User not found:', { userId: data.userId });
        const error: any = new Error('User not found');
        error.code = 404;
        throw error;
      }
      console.log('[OrderService] User found:', { userId: user._id, name: user.name });

      // Get subscription plan if provided
      let subscriptionPlan = null;
      if (data.subscriptionPlanId) {
        subscriptionPlan = await SubscriptionPlan.findById(data.subscriptionPlanId).session(session);
      }

      // Calculate total amount
      const totalAmount = this.calculateOrderTotal(data.items);

      // Check for existing pending orders with same items to prevent duplicates
      console.log('[OrderService] Checking for existing orders:', { 
        userId: data.userId, 
        totalAmount,
        itemsCount: data.items.length 
      });
      
      const existingOrder = await Order.findOne({
        userId: new Types.ObjectId(data.userId),
        status: 'pending',
        paymentStatus: 'pending',
        totalAmount: totalAmount,
        'items.serviceId': { $in: data.items.map(item => new Types.ObjectId(item.serviceId)) },
        'items.helperId': { $in: data.items.map(item => new Types.ObjectId(item.helperId)) },
        createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) } // Last 5 minutes
      }).session(session);

      if (existingOrder) {
        console.log('[OrderService] Existing order found:', { orderId: existingOrder._id });
        const error: any = new Error('Order already being processed');
        error.code = 409;
        throw error;
      }
      console.log('[OrderService] No existing orders found, proceeding with creation');

      // Prepare payment details
      let paymentDetails: PaymentDetails | undefined;
      if (data.paymentMethod === 'razorpay' && data.paymentId && data.orderId && data.signature) {
        paymentDetails = {
          razorpayOrderId: data.orderId,
          paymentId: data.paymentId,
          signature: data.signature
        };
      }

      // Create order within transaction
      const orderData = {
        userId: new Types.ObjectId(data.userId),
        items: data.items.map(item => ({
          ...item,
          serviceId: new Types.ObjectId(item.serviceId),
          helperId: new Types.ObjectId(item.helperId),
          price: Number(item.price)
        })),
        totalAmount,
        status: data.paymentMethod === 'razorpay' ? 'pending' : 'confirmed',
        address: data.address,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'razorpay' ? 'pending' : 'completed',
        paymentDetails,
        couponCode: data.couponCode,
        subscriptionPlanId: subscriptionPlan?._id
      };

      console.log('[OrderService] Creating order with data:', { 
        userId: orderData.userId,
        totalAmount: orderData.totalAmount,
        itemsCount: orderData.items.length,
        paymentMethod: orderData.paymentMethod
      });
      
      const order = new Order(orderData);
      await order.save({ session });
      console.log('[OrderService] Order created successfully:', { orderId: order._id });

      // Process wallet cashback if applicable
      if (data.paymentMethod === 'wallet' && subscriptionPlan && subscriptionPlan.wallet_cashback > 0 && data.walletCashbackAmount && data.walletCashbackAmount > 0) {
        await this.processWalletCashback(user._id.toString(), totalAmount, subscriptionPlan, order._id);
      }

      // Clear user cart within transaction
      try {
        await Cart.deleteMany({ userId: new Types.ObjectId(data.userId) }).session(session);
      } catch (error) {
        console.error('Error clearing user cart within transaction:', error);
        // Don't throw error as cart clearing is not critical for order creation
      }

      await session.commitTransaction();
      console.log('[OrderService] Transaction committed successfully:', { orderId: order._id });

      return {
        success: true,
        order: {
          _id: order._id,
          status: order.status,
          paymentStatus: order.paymentStatus
        }
      };
    } catch (error) {
      await session.abortTransaction();
      console.error('[OrderService] Transaction aborted:', error);
      
      if (error && typeof error === 'object' && 'code' in error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Failed to create order'
        };
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order'
      };
    } finally {
      session.endSession();
    }
  }

  async getOrders(userId?: string, filters?: OrderFilters, pagination?: OrderPagination): Promise<OrdersResult> {
    try {
      const page = pagination?.page || 1;
      const limit = pagination?.limit || 10;
      const skip = (page - 1) * limit;

      // Build query
      let query: any = {};
      if (userId) {
        query.userId = userId;
      }

      // Apply filters
      if (filters) {
        if (filters.status) query.status = filters.status;
        if (filters.paymentStatus) query.paymentStatus = filters.paymentStatus;
        if (filters.paymentMethod) query.paymentMethod = filters.paymentMethod;
        if (filters.minAmount || filters.maxAmount) {
          query.totalAmount = {};
          if (filters.minAmount) query.totalAmount.$gte = filters.minAmount;
          if (filters.maxAmount) query.totalAmount.$lte = filters.maxAmount;
        }
        if (filters.startDate || filters.endDate) {
          query.createdAt = {};
          if (filters.startDate) query.createdAt.$gte = filters.startDate;
          if (filters.endDate) query.createdAt.$lte = filters.endDate;
        }
      }

      // Get orders and count
      const [orders, total] = await Promise.all([
        this.orderRepository.findAll(userId, skip, limit),
        this.orderRepository.count(userId)
      ]);

      if (!orders || orders.length === 0) {
        return {
          success: true,
          orders: [],
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        };
      }

      // Transform orders
      const transformedOrders = orders.map(order => ({
        _id: (order as any)._id.toString(),
        orderNumber: (order as any)._id.toString().slice(-6).toUpperCase(),
        user: {
          name: (order as any).userId.name,
          email: (order as any).userId.email
        },
        service: {
          name: (order as any).items[0]?.serviceId?.name || 'N/A',
          unit: (order as any).items[0]?.serviceId?.unit || 'N/A'
        },
        quantity: (order as any).items[0]?.quantity || 0,
        totalAmount: (order as any).totalAmount,
        status: (order as any).status,
        paymentMethod: (order as any).paymentMethod || 'N/A',
        paymentStatus: (order as any).paymentStatus || 'N/A',
        createdAt: (order as any).createdAt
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
      console.error('Error fetching orders:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders'
      };
    }
  }

  async getOrderById(orderId: string, userId?: string): Promise<OrderResult> {
    try {
      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        return { success: false, error: 'Order not found' };
      }

      // Check authorization for user
      if (userId && (order as any).userId._id.toString() !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      // For admin, return the raw populated order
      if (!userId) {
        return { success: true, order };
      }

      // For user, transform order data (if needed)
      const transformedOrder = {
        _id: (order as any)._id.toString(),
        orderNumber: (order as any)._id.toString().slice(-6).toUpperCase(),
        items: (order as any).items.map((item: any) => ({
          ...item,
          serviceId: {
            _id: item.serviceId._id.toString(),
            name: item.serviceId.name,
            unit: item.serviceId.unit
          },
          helperId: {
            _id: item.helperId._id.toString(),
            name: item.helperId.name,
            email: item.helperId.email
          },
          date: item.date instanceof Date ? item.date.toISOString() : new Date(item.date).toISOString(),
        })),
        totalAmount: (order as any).totalAmount || 0,
        status: (order as any).status || 'pending',
        address: {
          street: (order as any).address?.street || '',
          city: (order as any).address?.city || '',
          state: (order as any).address?.state || '',
          pincode: (order as any).address?.pincode || '',
          phoneNumber: (order as any).address?.phoneNumber || ''
        },
        paymentMethod: (order as any).paymentMethod || 'cod',
        paymentStatus: (order as any).paymentStatus || 'pending',
        createdAt: (order as any).createdAt ? new Date((order as any).createdAt).toISOString() : new Date().toISOString(),
        updatedAt: (order as any).updatedAt ? new Date((order as any).updatedAt).toISOString() : new Date().toISOString(),
        paymentDetails: (order as any).paymentDetails || undefined,
        couponCode: (order as any).couponCode || undefined,
        subscriptionPlanId: (order as any).subscriptionPlanId || undefined,
      };

      return { success: true, order: transformedOrder };
    } catch (error) {
      console.error('Error fetching order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch order'
      };
    }
  }

  async updateOrder(orderId: string, data: UpdateOrderDTO): Promise<OrderResult> {
    try {
      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        return { success: false, error: 'Order not found' };
      }

      const updatedOrder = await this.orderRepository.update(orderId, data);
      
      // If order status is being changed to 'completed', credit helper's wallet
      if (data.status === 'completed' && (order as any).status !== 'completed') {
        await this.creditHelperWallet(orderId);
      }
      
      return { success: true, order: updatedOrder };
    } catch (error) {
      console.error('Error updating order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update order'
      };
    }
  }

  private async creditHelperWallet(orderId: string): Promise<void> {
    try {
      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        console.error('Order not found for wallet credit:', orderId);
        return;
      }

      const orderData = order as any;
      
      // Calculate helper earnings (80% of order total)
      const helperEarnings = orderData.totalAmount * 0.8;
      
      // Get helper ID from the first item (assuming single helper per order for simplicity)
      const helperId = orderData.items[0]?.helperId;
      if (!helperId) {
        console.error('No helper found in order:', orderId);
        return;
      }

      // Update helper's wallet balance
      const helper = await User.findById(helperId);
      if (!helper) {
        console.error('Helper not found:', helperId);
        return;
      }

      const currentBalance = helper.wallet || 0;
      const newBalance = currentBalance + helperEarnings;
      
      await User.findByIdAndUpdate(helperId, { wallet: newBalance });

      // Create wallet transaction record
      await this.walletTransactionRepository.create({
        userId: helperId,
        type: 'credit',
        amount: helperEarnings,
        status: 'success',
        description: `Payment for completed order #${orderId.toString().slice(-6).toUpperCase()}`,
        orderId: orderId.toString(),
        balance: newBalance
      });

      console.log(`Credited ₹${helperEarnings} to helper ${helperId} for order ${orderId}`);
    } catch (error) {
      console.error('Error crediting helper wallet:', error);
    }
  }

  async cancelOrder(data: CancelOrderDTO): Promise<CancelOrderResult> {
    try {
      const order = await this.orderRepository.findById(data.orderId);
      if (!order) {
        return { success: false, error: 'Order not found' };
      }

      // Check if user owns the order
      if ((order as any).userId._id.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized' };
      }

      // Check if order can be cancelled
      if ((order as any).status === 'cancelled') {
        return { success: false, error: 'Order is already cancelled' };
      }

      if ((order as any).status === 'completed') {
        return { success: false, error: 'Cannot cancel completed order' };
      }

      // Process refund if payment was completed
      let refundAmount = 0;
      if ((order as any).paymentStatus === 'completed') {
        const refundResult = await this.processPaymentRefund(data.orderId, data.userId);
        if (refundResult.success) {
          refundAmount = refundResult.refundAmount || 0;
        }
      }

      // Update order status
      await this.orderRepository.update(data.orderId, { status: 'cancelled' });

      return {
        success: true,
        message: 'Order cancelled successfully',
        refunded: (order as any).paymentStatus === 'completed',
        refundAmount
      };
    } catch (error) {
      console.error('Error cancelling order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to cancel order'
      };
    }
  }

  async replaceHelper(data: ReplaceHelperDTO): Promise<ReplaceHelperResult> {
    try {
      const order = await this.orderRepository.findById(data.orderId);
      if (!order) {
        return { success: false, error: 'Order not found' };
      }

      // Check if user owns the order
      if ((order as any).userId._id.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized' };
      }

      const item = (order as any).items[data.itemIdx];
      if (!item) {
        return { success: false, error: 'Order item not found' };
      }

      // Check for double booking
      const doubleBooked = await this.orderRepository.findByHelperId(data.newHelperId);
      const hasConflict = doubleBooked.some((existingOrder: any) => {
        return existingOrder._id.toString() !== data.orderId &&
               existingOrder.items.some((existingItem: any) => 
                 existingItem.serviceId._id.toString() === item.serviceId._id.toString() &&
                 existingItem.date.getTime() === item.date.getTime() &&
                 existingItem.timeSlot === item.timeSlot &&
                 ['pending', 'confirmed', 'in_progress'].includes(existingOrder.status)
               );
      });

      if (hasConflict) {
        return { success: false, error: 'Selected helper is already booked for this service, date, and time slot.' };
      }

      // Update the helper
      const updatedItems = [...(order as any).items];
      updatedItems[data.itemIdx] = {
        ...updatedItems[data.itemIdx],
        helperId: new Types.ObjectId(data.newHelperId)
      };

      await this.orderRepository.update(data.orderId, { items: updatedItems });
      return { success: true };
    } catch (error) {
      console.error('Error replacing helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to replace helper'
      };
    }
  }

  async getOrdersByHelper(helperId: string): Promise<OrdersResult> {
    try {
      const orders = await this.orderRepository.findByHelperId(helperId);
      
      const transformedOrders = orders.map(order => ({
        _id: (order as any)._id.toString(),
        orderNumber: (order as any)._id.toString().slice(-6).toUpperCase(),
        user: {
          name: (order as any).userId.name,
          email: (order as any).userId.email
        },
        service: {
          name: (order as any).items[0]?.serviceId?.name || 'N/A',
          unit: (order as any).items[0]?.serviceId?.unit || 'N/A'
        },
        quantity: (order as any).items[0]?.quantity || 0,
        totalAmount: (order as any).totalAmount,
        status: (order as any).status,
        paymentMethod: (order as any).paymentMethod || 'N/A',
        paymentStatus: (order as any).paymentStatus || 'N/A',
        createdAt: (order as any).createdAt
      }));

      return {
        success: true,
        orders: transformedOrders
      };
    } catch (error) {
      console.error('Error fetching orders by helper:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders by helper'
      };
    }
  }

  calculateOrderTotal(items: CreateOrderDTO['items']): number {
    return items.reduce((total, item) => total + (Number(item.price) * item.quantity), 0);
  }

  async validateOrderCreation(data: CreateOrderDTO): Promise<{ valid: boolean; error?: string }> {
    // Validate items
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
      return { valid: false, error: 'No items provided' };
    }

    // Validate address
    if (!data.address || !data.address.street || !data.address.city || 
        !data.address.state || !data.address.pincode || !data.address.phoneNumber) {
      return { valid: false, error: 'Invalid address' };
    }

    // Validate payment method
    if (!data.paymentMethod) {
      return { valid: false, error: 'Payment method is required' };
    }

    // Validate phone number format
    if (!/^\d{10}$/.test(data.address.phoneNumber)) {
      return { valid: false, error: 'Phone number must be 10 digits' };
    }

    return { valid: true };
  }

  async processPaymentRefund(orderId: string, userId: string): Promise<{ success: boolean; refundAmount?: number; error?: string }> {
    try {
      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        return { success: false, error: 'Order not found' };
      }

      const user = await User.findById(userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Determine refund percentage based on user's subscription
      let refundPercent = 50;
      let subscriptionName = null;
      if (user.subscription) {
        const plan = await SubscriptionPlan.findById(user.subscription);
        if (plan) {
          refundPercent = plan.refund_on_cancel || 50;
          subscriptionName = plan.name;
        }
      }

      const refundAmount = (order as any).totalAmount * (refundPercent / 100);

      // Add refund to wallet
      user.wallet = (user.wallet || 0) + refundAmount;
      await user.save();

      // Record wallet transaction
      await this.walletTransactionRepository.create({
        userId: user._id,
        amount: refundAmount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        orderId: new Types.ObjectId(orderId),
        description: `Order cancellation refund (${refundPercent}%)`
      });

      // Reverse cashback if it exists
      const cashbackTx = await this.walletTransactionRepository.findOne({
        orderId: new Types.ObjectId(orderId),
        type: 'credit',
        description: /Cashback/
      });

      if (cashbackTx && typeof (cashbackTx as any).amount === 'number') {
        user.wallet = (user.wallet || 0) - (cashbackTx as any).amount;
        await user.save();
        
        await this.walletTransactionRepository.create({
          userId: user._id,
          amount: (cashbackTx as any).amount,
          type: 'debit',
          status: 'success',
          createdAt: new Date(),
          orderId: new Types.ObjectId(orderId),
          description: 'Reversal of cashback for cancelled order'
        });
      }

      return { success: true, refundAmount };
    } catch (error) {
      console.error('Error processing payment refund:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process refund'
      };
    }
  }

  async clearUserCart(userId: string): Promise<void> {
    try {
      await Cart.deleteMany({ userId: new Types.ObjectId(userId) });
    } catch (error) {
      console.error('Error clearing user cart:', error);
      // Don't throw error as cart clearing is not critical for order creation
    }
  }

  private async processWalletCashback(userId: string, totalAmount: number, subscriptionPlan: any, orderId: Types.ObjectId): Promise<void> {
    try {
      const cashbackAmount = (totalAmount * subscriptionPlan.wallet_cashback) / 100;
      
      // Update user wallet
      await User.findByIdAndUpdate(userId, {
        $inc: { wallet: cashbackAmount }
      }, { new: true });

      // Record wallet transaction for cashback
      await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(userId),
        amount: cashbackAmount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        orderId,
        description: `Cashback from ${subscriptionPlan.name} subscription (${subscriptionPlan.wallet_cashback}%)`
      });
    } catch (error) {
      console.error('Error processing wallet cashback:', error);
      // Don't throw error as cashback is not critical for order creation
    }
  }

  async getOrdersForAdmin(pagination?: OrderPagination, search?: string): Promise<OrdersResult> {
    try {
      const page = pagination?.page || 1;
      const limit = pagination?.limit || 10;
      const skip = (page - 1) * limit;

      // Get all orders with populated user and service
      const [orders, total] = await Promise.all([
        this.orderRepository.findAll(undefined, skip, limit, search),
        this.orderRepository.count(undefined, search)
      ]);

      if (!orders || orders.length === 0) {
        return {
          success: true,
          orders: [],
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        };
      }

      // Transform orders - fix the data access with better error handling
      const transformedOrders = orders.map(order => {
        const firstItem = (order as any).items?.[0];
        
        return {
          _id: (order as any)._id.toString(),
          orderId: (order as any)._id.toString().slice(-8),
          userId: {
            name: (order as any).userId?.name || 'N/A',
            email: (order as any).userId?.email || 'N/A'
          },
          serviceId: {
            name: firstItem?.serviceId?.name || 'N/A',
            unit: firstItem?.serviceId?.unit || 'N/A'
          },
          helperId: {
            name: firstItem?.helperId?.name || 'Not assigned',
            email: firstItem?.helperId?.email || 'N/A'
          },
          quantity: firstItem?.quantity || 0,
          totalAmount: (order as any).totalAmount,
          status: (order as any).status,
          paymentMethod: (order as any).paymentMethod || 'N/A',
          paymentStatus: (order as any).paymentStatus || 'N/A',
          createdAt: (order as any).createdAt
        };
      });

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
      console.error('Error fetching admin orders:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch admin orders'
      };
    }
  }

  async getSalesForAdmin(filters?: SalesFilters, pagination?: OrderPagination): Promise<SalesResult> {
    try {
      const page = pagination?.page || 1;
      const limit = pagination?.limit || 10;
      const skip = (page - 1) * limit;

      // Build query filters
      const query: any = {};
      
      if (filters?.startDate || filters?.endDate) {
        query.createdAt = {};
        if (filters.startDate) {
          query.createdAt.$gte = new Date(filters.startDate);
        }
        if (filters.endDate) {
          query.createdAt.$lte = new Date(filters.endDate);
        }
      }

      if (filters?.status) {
        query.status = filters.status;
      }

      if (filters?.paymentStatus) {
        query.paymentStatus = filters.paymentStatus;
      }

      // Get orders with populated data using direct Order model
      await dbConnect();
      
      // Check if this is an export request (large limit)
      const isExportRequest = limit > 1000;
      
      // Get paginated orders for display
      const orders = await Order.find(query)
        .populate('userId', 'name email')
        .populate('items.serviceId', 'name unit regularPrice')
        .populate('items.helperId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Get total count for pagination
      const total = await Order.countDocuments(query);

      // For export requests, use the same data for both display and summary
      // For normal requests, get ALL orders for summary calculation
      let allOrdersForSummary = orders;
      if (!isExportRequest) {
        allOrdersForSummary = await Order.find(query)
          .populate('userId', 'name email')
          .populate('items.serviceId', 'name unit regularPrice')
          .populate('items.helperId', 'name')
          .lean();
      }

      if (!orders || orders.length === 0) {
        return {
          success: true,
          sales: [],
          summary: {
            totalSales: 0,
            totalDiscounts: 0,
            totalHelperEarnings: 0,
            totalOrders: 0,
            averageOrderValue: 0
          },
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        };
      }

      // Transform paginated orders into sales items for display
      const salesItems: SalesItem[] = [];
      orders.forEach((order: any) => {
        order.items.forEach((item: any) => {
          const regularPrice = item.serviceId?.regularPrice || item.price;
          const actualPrice = item.price;
          const discount = (regularPrice * item.quantity) - (actualPrice * item.quantity);
          const totalPrice = actualPrice * item.quantity;
          const helperEarnings = totalPrice * 0.8; // 80% to helper

          salesItems.push({
            _id: order._id.toString(),
            orderNumber: order._id.toString().slice(-6).toUpperCase(),
            customerName: order.userId?.name || 'N/A',
            customerEmail: order.userId?.email || 'N/A',
            serviceName: item.serviceId?.name || 'N/A',
            helperName: item.helperId?.name || 'N/A',
            quantity: item.quantity,
            actualPrice: actualPrice,
            regularPrice: regularPrice,
            discount: Math.max(0, discount),
            totalPrice: totalPrice,
            helperEarnings: helperEarnings,
            orderDate: new Date(order.createdAt).toISOString(),
            status: order.status,
            paymentStatus: order.paymentStatus
          });
        });
      });

      // Calculate summary from ALL matching orders (not just paginated ones)
      let totalSales = 0;
      let totalDiscounts = 0;
      let totalHelperEarnings = 0;
      let totalOrderCount = 0;

      allOrdersForSummary.forEach((order: any) => {
        totalOrderCount++;
        order.items.forEach((item: any) => {
          const regularPrice = item.serviceId?.regularPrice || item.price;
          const actualPrice = item.price;
          const discount = (regularPrice * item.quantity) - (actualPrice * item.quantity);
          const totalPrice = actualPrice * item.quantity;
          const helperEarnings = totalPrice * 0.8; // 80% to helper

          totalSales += totalPrice;
          totalDiscounts += Math.max(0, discount);
          totalHelperEarnings += helperEarnings;
        });
      });

      const summary: SalesSummary = {
        totalSales,
        totalDiscounts,
        totalHelperEarnings,
        totalOrders: totalOrderCount,
        averageOrderValue: totalOrderCount > 0 ? totalSales / totalOrderCount : 0
      };

      return {
        success: true,
        sales: salesItems,
        summary,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching sales for admin:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch sales data'
      };
    }
  }
} 