import { 
  IUserRepository, 
  IServiceRepository, 
  IOrderRepository, 
  ICategoryRepository, 
  ICartRepository, 
  IAddressRepository, 
  IReviewRepository, 
  IHelperRepository, 
  IOfferRepository, 
  ICouponRepository, 
  ISubscriptionPlanRepository, 
  IWalletTransactionRepository, 
  IChatHistoryRepository 
} from './repositories/interfaces';

import { UserRepository } from './repositories/UserRepository';
import { ServiceRepository } from './repositories/ServiceRepository';
import { OrderRepository } from './repositories/OrderRepository';
import { CategoryRepository } from './repositories/CategoryRepository';
import { CartRepository } from './repositories/CartRepository';
import { AddressRepository } from './repositories/AddressRepository';
import { ReviewRepository } from './repositories/ReviewRepository';
import { HelperRepository } from './repositories/HelperRepository';
import { OfferRepository } from './repositories/OfferRepository';
import { CouponRepository } from './repositories/CouponRepository';
import { SubscriptionPlanRepository } from './repositories/SubscriptionPlanRepository';
import { WalletTransactionRepository } from './repositories/WalletTransactionRepository';
import { ChatHistoryRepository } from './repositories/ChatHistoryRepository';

// Service imports
import { UserService } from './services/UserService';
import { ServiceService } from './services/ServiceService';
import { OrderService } from './services/OrderService';
import { CategoryService } from './services/CategoryService';
import { CartService } from './services/CartService';
import { AddressService } from './services/AddressService';
import { ReviewService } from './services/ReviewService';
import { HelperService } from './services/HelperService';
import { OfferService } from './services/OfferService';
import { CouponService } from './services/CouponService';
import { SubscriptionService } from './services/SubscriptionService';
import { WalletService } from './services/WalletService';
import { AuthService } from './services/AuthService';
import { PaymentService } from './services/PaymentService';
import { OtpService } from './services/OtpService';
import { UploadService } from './services/UploadService';

class Container {
  private static instance: Container;
  private services = new Map<string, any>();

  private constructor() {
    this.registerRepositories();
    this.registerServices();
  }

  public static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  private registerRepositories() {
    // Register repositories
    this.services.set('IUserRepository', new UserRepository());
    this.services.set('IServiceRepository', new ServiceRepository());
    this.services.set('IOrderRepository', new OrderRepository());
    this.services.set('ICategoryRepository', new CategoryRepository());
    this.services.set('ICartRepository', new CartRepository());
    this.services.set('IAddressRepository', new AddressRepository());
    this.services.set('IReviewRepository', new ReviewRepository());
    this.services.set('IHelperRepository', new HelperRepository());
    this.services.set('IOfferRepository', new OfferRepository());
    this.services.set('ICouponRepository', new CouponRepository());
    this.services.set('ISubscriptionPlanRepository', new SubscriptionPlanRepository());
    this.services.set('IWalletTransactionRepository', new WalletTransactionRepository());
    this.services.set('IChatHistoryRepository', new ChatHistoryRepository());
  }

  private registerServices() {
    // Register services with their dependencies
    this.services.set('UserService', new UserService(
      this.services.get('IUserRepository')
    ));
    
    this.services.set('ServiceService', new ServiceService(
      this.services.get('IServiceRepository')
    ));
    
    this.services.set('OrderService', new OrderService(
      this.services.get('IOrderRepository'),
      this.services.get('ICartRepository'),
      this.services.get('IWalletTransactionRepository'),
      this.services.get('IUserRepository')
    ));
    
    this.services.set('CategoryService', new CategoryService(
      this.services.get('ICategoryRepository')
    ));
    
    this.services.set('CartService', new CartService(
      this.services.get('ICartRepository'),
      this.services.get('IOrderRepository')
    ));
    
    this.services.set('AddressService', new AddressService(
      this.services.get('IAddressRepository')
    ));
    
    this.services.set('ReviewService', new ReviewService(
      this.services.get('IReviewRepository'),
      this.services.get('IUserRepository'),
      this.services.get('IServiceRepository')
    ));
    
    this.services.set('HelperService', new HelperService(
      this.services.get('IUserRepository'),
      this.services.get('IOrderRepository')
    ));
    
    this.services.set('OfferService', new OfferService(
      this.services.get('IOfferRepository'),
      this.services.get('IServiceRepository')
    ));
    
    this.services.set('CouponService', new CouponService(
      this.services.get('ICouponRepository')
    ));
    
    this.services.set('WalletService', new WalletService(
      this.services.get('IWalletTransactionRepository'),
      this.services.get('IUserRepository')
    ));
    
    this.services.set('SubscriptionService', new SubscriptionService(
      this.services.get('ISubscriptionPlanRepository'),
      this.services.get('IUserRepository'),
      this.services.get('WalletService')
    ));
    
    this.services.set('AuthService', new AuthService(
      this.services.get('IUserRepository')
    ));
    
    this.services.set('PaymentService', new PaymentService(
      this.services.get('AuthService'),
      this.services.get('IUserRepository'),
      this.services.get('IOrderRepository'),
      this.services.get('IWalletTransactionRepository'),
      this.services.get('ISubscriptionPlanRepository')
    ));
    this.services.set('OtpService', new OtpService());
    this.services.set('UploadService', new UploadService());
  }

  public get<T>(token: string): T {
    const service = this.services.get(token);
    if (!service) {
      throw new Error(`Service ${token} not found in container`);
    }
    return service as T;
  }

  public register<T>(token: string, implementation: T): void {
    this.services.set(token, implementation);
  }
}

// Export singleton instance
export const container = Container.getInstance();

// Export type-safe getters
export const getContainer = () => container; 