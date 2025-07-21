import { WalletTransactionRepository } from '@/lib/repositories/WalletTransactionRepository';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { IWalletTransactionRepository, IUserRepository } from '@/lib/repositories/interfaces';
import { IWalletTransaction } from '@/lib/models/WalletTransaction';
import { User } from '@/lib/models/User';
import { WalletTransaction } from '@/lib/models/WalletTransaction';
import { Types } from 'mongoose';
import Razorpay from 'razorpay';
import crypto from 'crypto';

// DTOs
export interface GetBalanceDTO {
  userId: string;
}

export interface GetTransactionsDTO {
  userId: string;
  page?: number;
  limit?: number;
  type?: 'credit' | 'debit';
  status?: 'success' | 'failed';
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
}

export interface CreateTopUpOrderDTO {
  userId: string;
  amount: number;
}

export interface ProcessTopUpDTO {
  userId: string;
  orderId: string;
  paymentId: string;
  signature: string;
  amount: number;
}

export interface ProcessPaymentDTO {
  userId: string;
  amount: number;
  orderId?: string;
  description?: string;
}

export interface AddFundsDTO {
  userId: string;
  amount: number;
  description?: string;
  orderId?: string;
}

export interface DeductFundsDTO {
  userId: string;
  amount: number;
  description?: string;
  orderId?: string;
}

export interface RefundDTO {
  userId: string;
  amount: number;
  originalOrderId: string;
  description?: string;
}

export interface TransactionDTO {
  _id: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'success' | 'failed';
  createdAt: Date;
  orderId?: string;
  description?: string;
  balance?: number;
}

// Result types
export interface BalanceResult {
  success: boolean;
  balance?: number;
  error?: string;
}

export interface TransactionsResult {
  success: boolean;
  transactions?: TransactionDTO[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface TopUpOrderResult {
  success: boolean;
  order?: any;
  error?: string;
}

export interface PaymentResult {
  success: boolean;
  transaction?: any;
  error?: string;
}

export interface TransactionResult {
  success: boolean;
  transaction?: TransactionDTO;
  error?: string;
}

export interface WalletOperationResult {
  success: boolean;
  newBalance?: number;
  transaction?: TransactionDTO;
  error?: string;
}

// Service interface
export interface IWalletService {
  getBalance(data: GetBalanceDTO): Promise<BalanceResult>;
  getTransactions(data: GetTransactionsDTO): Promise<TransactionsResult>;
  createTopUpOrder(data: CreateTopUpOrderDTO): Promise<TopUpOrderResult>;
  processTopUp(data: ProcessTopUpDTO): Promise<WalletOperationResult>;
  processPayment(data: ProcessPaymentDTO): Promise<PaymentResult>;
  addFunds(data: AddFundsDTO): Promise<WalletOperationResult>;
  deductFunds(data: DeductFundsDTO): Promise<WalletOperationResult>;
  refund(data: RefundDTO): Promise<WalletOperationResult>;
  validateAmount(amount: number): boolean;
  validatePaymentSignature(orderId: string, paymentId: string, signature: string): boolean;
  calculateTransactionFees(amount: number): number;
  getTransactionHistory(userId: string, filters?: any): Promise<TransactionsResult>;
}

// Service implementation
export class WalletService implements IWalletService {
  private walletTransactionRepository: IWalletTransactionRepository;
  private userRepository: IUserRepository;
  private razorpay: Razorpay;

  constructor(
    walletTransactionRepository?: IWalletTransactionRepository,
    userRepository?: IUserRepository
  ) {
    this.walletTransactionRepository = walletTransactionRepository || new WalletTransactionRepository();
    this.userRepository = userRepository || new UserRepository();
    this.razorpay = new Razorpay({
      key_id: 'rzp_test_i9izUUefx8Qaog',
      key_secret: 'n9lKsQsltI1L7M2vW6aypFQI',
    });
  }

  async getBalance(data: GetBalanceDTO): Promise<BalanceResult> {
    try {
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      return {
        success: true,
        balance: user.wallet || 0
      };
    } catch (error) {
      console.error('Error getting wallet balance:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get wallet balance'
      };
    }
  }

  async getTransactions(data: GetTransactionsDTO): Promise<TransactionsResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      // Build query
      let query: any = { userId: new Types.ObjectId(data.userId) };

      if (data.type) query.type = data.type;
      if (data.status) query.status = data.status;
      if (data.minAmount || data.maxAmount) {
        query.amount = {};
        if (data.minAmount) query.amount.$gte = data.minAmount;
        if (data.maxAmount) query.amount.$lte = data.maxAmount;
      }
      if (data.startDate || data.endDate) {
        query.createdAt = {};
        if (data.startDate) query.createdAt.$gte = data.startDate;
        if (data.endDate) query.createdAt.$lte = data.endDate;
      }

      // Get transactions and count
      const [transactions, total] = await Promise.all([
        this.walletTransactionRepository.findByUserId(data.userId, page, limit),
        this.walletTransactionRepository.countByUserId(data.userId)
      ]);

      // Transform to DTO format
      const transformedTransactions: TransactionDTO[] = (transactions as any[]).map(transaction => ({
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        orderId: transaction.orderId?.toString(),
        description: transaction.description
      }));

      return {
        success: true,
        transactions: transformedTransactions,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting wallet transactions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get wallet transactions'
      };
    }
  }

  async createTopUpOrder(data: CreateTopUpOrderDTO): Promise<TopUpOrderResult> {
    try {
      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Create Razorpay order
      const options = {
        amount: data.amount * 100, // Razorpay expects paise
        currency: 'INR',
        payment_capture: 1,
        notes: { 
          purpose: 'wallet_topup',
          userId: data.userId
        },
      };

      const order = await this.razorpay.orders.create(options);

      return {
        success: true,
        order
      };
    } catch (error) {
      console.error('Error creating top-up order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create top-up order'
      };
    }
  }

  async processTopUp(data: ProcessTopUpDTO): Promise<WalletOperationResult> {
    try {
      // Validate signature
      if (!this.validatePaymentSignature(data.orderId, data.paymentId, data.signature)) {
        return { success: false, error: 'Invalid payment signature' };
      }

      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Get user
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Add funds to wallet
      const currentBalance = user.wallet || 0;
      const newBalance = currentBalance + data.amount;
      
      user.wallet = newBalance;
      await user.save();

      // Record transaction
      const transaction = await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(data.userId),
        amount: data.amount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        description: `Wallet top-up via Razorpay (Order: ${data.orderId})`
      });

      const transactionDTO: TransactionDTO = {
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        description: transaction.description
      };

      return {
        success: true,
        newBalance,
        transaction: transactionDTO
      };
    } catch (error) {
      console.error('Error processing top-up:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process top-up'
      };
    }
  }

  async processPayment(data: ProcessPaymentDTO): Promise<PaymentResult> {
    try {
      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Get user and check balance
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const currentBalance = user.wallet || 0;
      if (currentBalance < data.amount) {
        return { success: false, error: 'Insufficient wallet balance' };
      }

      // Deduct from wallet
      const newBalance = currentBalance - data.amount;
      user.wallet = newBalance;
      await user.save();

      // Record transaction
      const transaction = await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(data.userId),
        amount: data.amount,
        type: 'debit',
        status: 'success',
        createdAt: new Date(),
        orderId: data.orderId, // Store as string, not ObjectId
        description: data.description || 'Wallet payment'
      });

      return {
        success: true,
        transaction
      };
    } catch (error) {
      console.error('Error processing payment:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process payment'
      };
    }
  }

  async addFunds(data: AddFundsDTO): Promise<WalletOperationResult> {
    try {
      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Get user
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Add funds to wallet
      const currentBalance = user.wallet || 0;
      const newBalance = currentBalance + data.amount;
      
      user.wallet = newBalance;
      await user.save();

      // Record transaction
      const transaction = await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(data.userId),
        amount: data.amount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        orderId: data.orderId, // Store as string, not ObjectId
        description: data.description || 'Funds added to wallet'
      });

      const transactionDTO: TransactionDTO = {
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        orderId: transaction.orderId?.toString(),
        description: transaction.description
      };

      return {
        success: true,
        newBalance,
        transaction: transactionDTO
      };
    } catch (error) {
      console.error('Error adding funds:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add funds'
      };
    }
  }

  async deductFunds(data: DeductFundsDTO): Promise<WalletOperationResult> {
    try {
      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Get user and check balance
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const currentBalance = user.wallet || 0;
      if (currentBalance < data.amount) {
        return { success: false, error: 'Insufficient wallet balance' };
      }

      // Deduct from wallet
      const newBalance = currentBalance - data.amount;
      user.wallet = newBalance;
      await user.save();

      // Record transaction
      const transaction = await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(data.userId),
        amount: data.amount,
        type: 'debit',
        status: 'success',
        createdAt: new Date(),
        orderId: data.orderId, // Store as string, not ObjectId
        description: data.description || 'Funds deducted from wallet'
      });

      const transactionDTO: TransactionDTO = {
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        orderId: transaction.orderId?.toString(),
        description: transaction.description
      };

      return {
        success: true,
        newBalance,
        transaction: transactionDTO
      };
    } catch (error) {
      console.error('Error deducting funds:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to deduct funds'
      };
    }
  }

  async refund(data: RefundDTO): Promise<WalletOperationResult> {
    try {
      // Validate amount
      if (!this.validateAmount(data.amount)) {
        return { success: false, error: 'Invalid amount' };
      }

      // Get user
      const user = await User.findById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Add refund to wallet
      const currentBalance = user.wallet || 0;
      const newBalance = currentBalance + data.amount;
      
      user.wallet = newBalance;
      await user.save();

      // Record transaction
      const transaction = await this.walletTransactionRepository.create({
        userId: new Types.ObjectId(data.userId),
        amount: data.amount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        orderId: data.originalOrderId, // Store as string, not ObjectId
        description: data.description || `Refund for order ${data.originalOrderId}`
      });

      const transactionDTO: TransactionDTO = {
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        orderId: transaction.orderId?.toString(),
        description: transaction.description
      };

      return {
        success: true,
        newBalance,
        transaction: transactionDTO
      };
    } catch (error) {
      console.error('Error processing refund:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to process refund'
      };
    }
  }

  validateAmount(amount: number): boolean {
    return amount > 0 && amount <= 100000; // Max 1 lakh
  }

  validatePaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
    try {
      const body = orderId + '|' + paymentId;
      const expectedSignature = crypto
        .createHmac('sha256', 'n9lKsQsltI1L7M2vW6aypFQI')
        .update(body)
        .digest('hex');
      
      return expectedSignature === signature;
    } catch (error) {
      console.error('Error validating payment signature:', error);
      return false;
    }
  }

  calculateTransactionFees(amount: number): number {
    // Example fee calculation (2% + GST)
    const baseFee = amount * 0.02;
    const gst = baseFee * 0.18;
    return baseFee + gst;
  }

  async getTransactionHistory(userId: string, filters?: any): Promise<TransactionsResult> {
    try {
      const page = filters?.page || 1;
      const limit = filters?.limit || 10;

      const transactions = await this.walletTransactionRepository.findByUserId(userId, page, limit);
      const total = await this.walletTransactionRepository.countByUserId(userId);

      const transformedTransactions: TransactionDTO[] = (transactions as any[]).map(transaction => ({
        _id: transaction._id.toString(),
        userId: transaction.userId.toString(),
        amount: transaction.amount,
        type: transaction.type,
        status: transaction.status,
        createdAt: new Date(transaction.createdAt),
        orderId: transaction.orderId?.toString(),
        description: transaction.description,
        balance: transaction.balance
      }));

      return {
        success: true,
        transactions: transformedTransactions,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting transaction history:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get transaction history'
      };
    }
  }
} 