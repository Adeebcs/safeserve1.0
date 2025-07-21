// Test file to verify DI is working
import { container } from './container';
import { UserService } from './services/UserService';
import { ServiceService } from './services/ServiceService';
import { OrderService } from './services/OrderService';
import { CartService } from './services/CartService';
import { AuthService } from './services/AuthService';
import { CategoryService } from './services/CategoryService';
import { AddressService } from './services/AddressService';
import { ReviewService } from './services/ReviewService';
import { HelperService } from './services/HelperService';
import { OfferService } from './services/OfferService';
import { CouponService } from './services/CouponService';
import { SubscriptionService } from './services/SubscriptionService';
import { WalletService } from './services/WalletService';
import { PaymentService } from './services/PaymentService';
import { IUserRepository } from './repositories/interfaces';

// Test 1: Get services from container
const userService = container.get<UserService>('UserService');
const serviceService = container.get<ServiceService>('ServiceService');
const orderService = container.get<OrderService>('OrderService');
const cartService = container.get<CartService>('CartService');
const authService = container.get<AuthService>('AuthService');
const categoryService = container.get<CategoryService>('CategoryService');
const addressService = container.get<AddressService>('AddressService');
const reviewService = container.get<ReviewService>('ReviewService');
const helperService = container.get<HelperService>('HelperService');
const offerService = container.get<OfferService>('OfferService');
const couponService = container.get<CouponService>('CouponService');
const subscriptionService = container.get<SubscriptionService>('SubscriptionService');
const walletService = container.get<WalletService>('WalletService');
const paymentService = container.get<PaymentService>('PaymentService');

console.log('✅ UserService retrieved from container:', !!userService);
console.log('✅ ServiceService retrieved from container:', !!serviceService);
console.log('✅ OrderService retrieved from container:', !!orderService);
console.log('✅ CartService retrieved from container:', !!cartService);
console.log('✅ AuthService retrieved from container:', !!authService);
console.log('✅ CategoryService retrieved from container:', !!categoryService);
console.log('✅ AddressService retrieved from container:', !!addressService);
console.log('✅ ReviewService retrieved from container:', !!reviewService);
console.log('✅ HelperService retrieved from container:', !!helperService);
console.log('✅ OfferService retrieved from container:', !!offerService);
console.log('✅ CouponService retrieved from container:', !!couponService);
console.log('✅ SubscriptionService retrieved from container:', !!subscriptionService);
console.log('✅ WalletService retrieved from container:', !!walletService);
console.log('✅ PaymentService retrieved from container:', !!paymentService);

// Test 2: Verify services have repository dependencies
console.log('✅ UserService has repository:', !!(userService as any).userRepository);
console.log('✅ ServiceService has repository:', !!(serviceService as any).serviceRepository);
console.log('✅ OrderService has repositories:', !!(orderService as any).orderRepository && !!(orderService as any).cartRepository);
console.log('✅ CartService has repositories:', !!(cartService as any).cartRepository && !!(cartService as any).orderRepository);
console.log('✅ AuthService has repository:', !!(authService as any).userRepository);
console.log('✅ CategoryService has repository:', !!(categoryService as any).categoryRepository);
console.log('✅ AddressService has repository:', !!(addressService as any).addressRepository);
console.log('✅ ReviewService has repositories:', !!(reviewService as any).reviewRepository && !!(reviewService as any).userRepository);
console.log('✅ HelperService has repositories:', !!(helperService as any).userRepository && !!(helperService as any).orderRepository);
console.log('✅ OfferService has repositories:', !!(offerService as any).offerRepository && !!(offerService as any).serviceRepository);
console.log('✅ CouponService has repository:', !!(couponService as any).couponRepository);
console.log('✅ SubscriptionService has repositories:', !!(subscriptionService as any).subscriptionPlanRepository && !!(subscriptionService as any).userRepository);
console.log('✅ WalletService has repositories:', !!(walletService as any).walletTransactionRepository && !!(walletService as any).userRepository);
console.log('✅ PaymentService has repositories:', !!(paymentService as any).userRepository && !!(paymentService as any).orderRepository);

// Test 3: Get repositories directly
const userRepository = container.get<IUserRepository>('IUserRepository');
console.log('✅ UserRepository retrieved from container:', !!userRepository);

// Test 4: Test service methods exist
console.log('✅ UserService has getUsers method:', typeof userService.getUsers === 'function');
console.log('✅ ServiceService has getAllServices method:', typeof serviceService.getAllServices === 'function');
console.log('✅ OrderService has getOrders method:', typeof orderService.getOrders === 'function');
console.log('✅ CartService has getCartItems method:', typeof cartService.getCartItems === 'function');
console.log('✅ AuthService has loginUser method:', typeof authService.loginUser === 'function');
console.log('✅ CategoryService has getAllCategories method:', typeof categoryService.getAllCategories === 'function');
console.log('✅ AddressService has getUserAddresses method:', typeof addressService.getUserAddresses === 'function');
console.log('✅ ReviewService has createReview method:', typeof reviewService.createReview === 'function');
console.log('✅ HelperService has getHelpers method:', typeof helperService.getHelpers === 'function');
console.log('✅ OfferService has getOffers method:', typeof offerService.getOffers === 'function');
console.log('✅ CouponService has getCoupons method:', typeof couponService.getCoupons === 'function');
console.log('✅ SubscriptionService has getSubscriptionPlans method:', typeof subscriptionService.getSubscriptionPlans === 'function');
console.log('✅ WalletService has getBalance method:', typeof walletService.getBalance === 'function');
console.log('✅ PaymentService has createPaymentOrder method:', typeof paymentService.createPaymentOrder === 'function');

export { userService, serviceService, orderService, cartService, authService, categoryService, addressService, reviewService, helperService, offerService, couponService, subscriptionService, walletService, paymentService, userRepository }; 