import { Types } from 'mongoose';

// Base interface for common repository operations
export interface IBaseRepository<T> {
  findById(id: string): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, updateData: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<T | null>;
}

// User Repository Interface
export interface IUserRepository extends IBaseRepository<any> {
  createUser(userData: any): Promise<any>;
  findUserByEmail(email: string): Promise<any | null>;
  findUserByGoogleId(googleId: string): Promise<any | null>;
  findUserById(id: string): Promise<any | null>;
  updateUser(id: string, updateData: any): Promise<any>;
  deleteUser(id: string): Promise<any | null>;
}

// Service Repository Interface
export interface IServiceRepository extends IBaseRepository<any> {
  findAll(): Promise<any[]>;
  create(serviceData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  updateAll(updateData: any): Promise<any>;
  findByCategory(categoryId: string): Promise<any[]>;
  findByNameAndCategory(name: string, categoryId: string, excludeId?: string): Promise<any | null>;
}

// Order Repository Interface
export interface IOrderRepository extends IBaseRepository<any> {
  findAll(userId?: string, skip?: number, limit?: number, search?: string): Promise<any[]>;
  count(userId?: string, search?: string): Promise<number>;
  findByHelperId(helperId: string): Promise<any[]>;
  create(orderData: Partial<any>): Promise<any>;
  update(id: string, updateData: Partial<any>): Promise<any | null>;
  delete(id: string): Promise<any | null>;
}

// Category Repository Interface
export interface ICategoryRepository extends IBaseRepository<any> {
  findAll(): Promise<any[]>;
  findById(id: string): Promise<any | null>;
  create(categoryData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  findActive(): Promise<any[]>;
}

// Cart Repository Interface
export interface ICartRepository extends IBaseRepository<any> {
  findByUserId(userId: string): Promise<any[]>;
  findById(id: string): Promise<any | null>;
  create(cartData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  deleteByUserId(userId: string): Promise<any>;
}

// Address Repository Interface
export interface IAddressRepository extends IBaseRepository<any> {
  findAllByUserId(userId: string): Promise<any[]>;
  findById(id: string): Promise<any | null>;
  create(addressData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  setDefault(userId: string, addressId: string): Promise<any | null>;
}

// Review Repository Interface
export interface IReviewRepository extends IBaseRepository<any> {
  findAll(): Promise<any[]>;
  findByServiceId(serviceId: string): Promise<any[]>;
  findByUserId(userId: string): Promise<any[]>;
  findByHelperId(helperId: string): Promise<any[]>;
  create(reviewData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
}

// Helper Repository Interface
export interface IHelperRepository extends IBaseRepository<any> {
  findAll(): Promise<any[]>;
  findAvailable(): Promise<any[]>;
  findById(id: string): Promise<any | null>;
  create(helperData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
}

// Offer Repository Interface
export interface IOfferRepository extends IBaseRepository<any> {
  getAll(): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(data: Partial<any>): Promise<any>;
  updateById(id: string, data: Partial<any>): Promise<any | null>;
  deleteById(id: string): Promise<any | null>;
}

// Coupon Repository Interface
export interface ICouponRepository extends IBaseRepository<any> {
  getAll(): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(data: Partial<any>): Promise<any>;
  updateById(id: string, data: Partial<any>): Promise<any | null>;
  deleteById(id: string): Promise<any | null>;
}

// Subscription Plan Repository Interface
export interface ISubscriptionPlanRepository extends IBaseRepository<any> {
  getAll(): Promise<any[]>;
  getById(id: string): Promise<any | null>;
  create(data: Partial<any>): Promise<any>;
  updateById(id: string, data: Partial<any>): Promise<any | null>;
  deleteById(id: string): Promise<any | null>;
}

// Wallet Transaction Repository Interface
export interface IWalletTransactionRepository extends IBaseRepository<any> {
  findAll(): Promise<any[]>;
  findByUserId(userId: string, page?: number, limit?: number): Promise<any[]>;
  countByUserId(userId: string): Promise<number>;
  findById(id: string): Promise<any | null>;
  create(transactionData: any): Promise<any>;
  update(id: string, updateData: any): Promise<any | null>;
  delete(id: string): Promise<any | null>;
  findOne(query: any): Promise<any | null>;
}

// Chat History Repository Interface
export interface IChatHistoryRepository {
  getUserChats(userId: string): Promise<any[]>;
  getHelperChats(helperId: string): Promise<any[]>;
  getChatById(chatId: string): Promise<any | null>;
  getChatByUserAndHelper(userId: string, helperId: string): Promise<any | null>;
  createChat(chatData: any): Promise<any>;
  updateLastMessage(chatId: string, lastMessage: any): Promise<any | null>;
  deactivateChat(chatId: string): Promise<any | null>;
  getChatStats(userId: string, isHelper?: boolean): Promise<{ total: number; active: number }>;
} 