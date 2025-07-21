# Dependency Injection Migration Guide

## ✅ Completed Services
1. **UserService** - ✅ Updated with IUserRepository dependency
2. **ServiceService** - ✅ Updated with IServiceRepository dependency
3. **OrderService** - ✅ Updated with IOrderRepository, ICartRepository, IWalletTransactionRepository, IUserRepository dependencies
4. **CartService** - ✅ Updated with ICartRepository, IOrderRepository dependencies
5. **AuthService** - ✅ Updated with IUserRepository dependency
6. **CategoryService** - ✅ Updated with ICategoryRepository dependency
7. **AddressService** - ✅ Updated with IAddressRepository dependency
8. **ReviewService** - ✅ Updated with IReviewRepository, IUserRepository, IServiceRepository dependencies
9. **HelperService** - ✅ Updated with IUserRepository, IOrderRepository dependencies
10. **OfferService** - ✅ Updated with IOfferRepository, IServiceRepository dependencies
11. **CouponService** - ✅ Updated with ICouponRepository dependency
12. **SubscriptionService** - ✅ Updated with ISubscriptionPlanRepository, IUserRepository, WalletService dependencies
13. **WalletService** - ✅ Updated with IWalletTransactionRepository, IUserRepository dependencies
14. **PaymentService** - ✅ Updated with AuthService, IUserRepository, IOrderRepository, IWalletTransactionRepository, ISubscriptionPlanRepository dependencies

## 🔄 Remaining Services to Update

### Step-by-Step Process for Each Service:

#### 1. Update Service Constructor
```typescript
// Before
export class SomeService {
  private someRepository: SomeRepository;

  constructor() {
    this.someRepository = new SomeRepository();
  }
}

// After
export class SomeService {
  private someRepository: ISomeRepository;

  constructor(someRepository?: ISomeRepository) {
    this.someRepository = someRepository || new SomeRepository();
  }
}
```

#### 2. Add Interface Import
```typescript
import { ISomeRepository } from '@/lib/repositories/interfaces';
```

#### 3. Update Container Registration
```typescript
// In src/lib/container.ts
this.services.set('SomeService', new SomeService(
  this.services.get('ISomeRepository')
));
```

#### 4. Update API Routes
```typescript
// Before
const someService = new SomeService();

// After
const someService = container.get<SomeService>('SomeService');
```

## 📋 Services to Migrate

### High Priority (Most Used)
- [x] **OrderService** - ✅ Uses IOrderRepository, ICartRepository, IUserRepository
- [x] **CartService** - ✅ Uses ICartRepository, IOrderRepository
- [x] **AuthService** - ✅ Uses IUserRepository
- [x] **CategoryService** - ✅ Uses ICategoryRepository

### Medium Priority
- [x] **AddressService** - ✅ Uses IAddressRepository
- [x] **ReviewService** - ✅ Uses IReviewRepository, IUserRepository, IServiceRepository
- [x] **HelperService** - ✅ Uses IUserRepository, IOrderRepository
- [x] **OfferService** - ✅ Uses IOfferRepository, IServiceRepository

### Low Priority
- [x] **CouponService** - ✅ Uses ICouponRepository
- [x] **SubscriptionService** - ✅ Uses ISubscriptionPlanRepository, IUserRepository, WalletService
- [x] **WalletService** - ✅ Uses IWalletTransactionRepository, IUserRepository
- [x] **PaymentService** - ✅ Uses AuthService, IUserRepository, IOrderRepository, IWalletTransactionRepository, ISubscriptionPlanRepository

### No Dependencies (Keep as is)
- [ ] **OtpService** - No repository dependencies
- [ ] **UploadService** - No repository dependencies

## 🧪 Testing Each Migration

### 1. Test Service Retrieval
```typescript
const service = container.get<SomeService>('SomeService');
console.log('✅ Service retrieved:', !!service);
```

### 2. Test Repository Dependency
```typescript
console.log('✅ Has repository:', !!(service as any).someRepository);
```

### 3. Test Service Methods
```typescript
console.log('✅ Has methods:', typeof service.someMethod === 'function');
```

## 🚀 Benefits After Migration

✅ **Better Testing** - Easy to mock dependencies  
✅ **Loose Coupling** - Services don't create their own dependencies  
✅ **Flexibility** - Easy to swap implementations  
✅ **Type Safety** - Full TypeScript support  
✅ **Maintainability** - Centralized dependency management  

## 🔧 Troubleshooting

### Common Issues:
1. **Missing Interface Methods** - Add base repository methods
2. **Type Errors** - Ensure proper interface imports
3. **Container Errors** - Check service registration order

### Debug Commands:
```typescript
// Check if service exists in container
console.log('Available services:', Array.from(container['services'].keys()));

// Test service retrieval
try {
  const service = container.get('ServiceName');
  console.log('✅ Service found');
} catch (error) {
  console.log('❌ Service not found:', error.message);
}
``` 