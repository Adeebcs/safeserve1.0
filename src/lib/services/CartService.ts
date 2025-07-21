import { CartRepository } from '@/lib/repositories/CartRepository';
import { OrderRepository } from '@/lib/repositories/OrderRepository';
import { ICartRepository, IOrderRepository } from '@/lib/repositories/interfaces';
import { ICart } from '@/lib/models/Cart';
import { Order } from '@/lib/models/Order';
import { Cart } from '@/lib/models/Cart';
import { Types } from 'mongoose';

// DTOs
export interface AddToCartDTO {
  userId: string;
  serviceId: string;
  helperId: string;
  quantity: number;
  date: Date;
  timeSlot: 'morning' | 'afternoon';
}

export interface UpdateCartItemDTO {
  cartItemId: string;
  userId: string;
  quantity: number;
}

export interface RemoveFromCartDTO {
  cartItemId: string;
  userId: string;
}

export interface ClearCartDTO {
  userId: string;
}

export interface CartItemDTO {
  _id: string;
  userId: string;
  serviceId: {
    _id: string;
    name: string;
    description: string;
    unit: string;
    regularPrice: number;
    actualPrice?: number;
  };
  helperId: {
    _id: string;
    name: string;
    rating: number;
  };
  quantity: number;
  date: Date;
  timeSlot: 'morning' | 'afternoon';
  createdAt: Date;
  updatedAt: Date;
}

export interface CartFilters {
  date?: Date;
  timeSlot?: 'morning' | 'afternoon';
  serviceId?: string;
  helperId?: string;
}

// Result types
export interface CartResult {
  success: boolean;
  cartItem?: any;
  error?: string;
}

export interface CartItemsResult {
  success: boolean;
  cartItems?: CartItemDTO[];
  error?: string;
}

export interface CartValidationResult {
  valid: boolean;
  error?: string;
  conflicts?: Array<{
    type: 'cart' | 'order';
    helperId: string;
    date: Date;
    timeSlot: string;
  }>;
}

export interface CartSummaryResult {
  success: boolean;
  summary?: {
    totalItems: number;
    totalQuantity: number;
    estimatedTotal: number;
    items: CartItemDTO[];
  };
  error?: string;
}

// Service interface
export interface ICartService {
  addToCart(data: AddToCartDTO): Promise<CartResult>;
  getCartItems(userId: string, filters?: CartFilters): Promise<CartItemsResult>;
  getCartItem(cartItemId: string, userId: string): Promise<CartResult>;
  updateCartItem(data: UpdateCartItemDTO): Promise<CartResult>;
  removeFromCart(data: RemoveFromCartDTO): Promise<CartResult>;
  clearCart(data: ClearCartDTO): Promise<CartResult>;
  validateCartItem(data: AddToCartDTO): Promise<CartValidationResult>;
  checkDoubleBooking(helperId: string, date: Date, timeSlot: string, excludeCartItemId?: string): Promise<CartValidationResult>;
  getCartSummary(userId: string): Promise<CartSummaryResult>;
  moveCartToOrder(userId: string): Promise<{ success: boolean; cartItems?: any[]; error?: string }>;
}

// Service implementation
export class CartService implements ICartService {
  private cartRepository: ICartRepository;
  private orderRepository: IOrderRepository;

  constructor(
    cartRepository?: ICartRepository,
    orderRepository?: IOrderRepository
  ) {
    this.cartRepository = cartRepository || new CartRepository();
    this.orderRepository = orderRepository || new OrderRepository();
  }

  async addToCart(data: AddToCartDTO): Promise<CartResult> {
    try {
      // Validate cart item
      const validation = await this.validateCartItem(data);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.error,
          cartItem: validation.conflicts ? { conflicts: validation.conflicts } : undefined
        };
      }

      // Check for existing cart item with same service, helper, date, and time slot
      const existingCartItem = await Cart.findOne({
        userId: new Types.ObjectId(data.userId),
        serviceId: new Types.ObjectId(data.serviceId),
        helperId: new Types.ObjectId(data.helperId),
        date: new Date(data.date),
        timeSlot: data.timeSlot
      });

      if (existingCartItem) {
        // Update quantity if item already exists
        const updatedQuantity = existingCartItem.quantity + data.quantity;
        const updatedCartItem = await this.cartRepository.update(existingCartItem._id.toString(), {
          quantity: updatedQuantity
        });

        return {
          success: true,
          cartItem: updatedCartItem
        };
      }

      // Create new cart item
      const cartItem = await this.cartRepository.create({
        userId: new Types.ObjectId(data.userId),
        serviceId: new Types.ObjectId(data.serviceId),
        helperId: new Types.ObjectId(data.helperId),
        quantity: data.quantity,
        date: new Date(data.date),
        timeSlot: data.timeSlot
      });

      return {
        success: true,
        cartItem
      };
    } catch (error) {
      console.error('Error adding to cart:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add item to cart'
      };
    }
  }

  async getCartItems(userId: string, filters?: CartFilters): Promise<CartItemsResult> {
    try {
      let cartItems = await this.cartRepository.findByUserId(userId) as any[];

      // Apply filters if provided
      if (filters) {
        cartItems = cartItems.filter(item => {
          if (filters.date && new Date(item.date).toDateString() !== new Date(filters.date).toDateString()) {
            return false;
          }
          if (filters.timeSlot && item.timeSlot !== filters.timeSlot) {
            return false;
          }
          if (filters.serviceId && item.serviceId._id.toString() !== filters.serviceId) {
            return false;
          }
          if (filters.helperId && item.helperId._id.toString() !== filters.helperId) {
            return false;
          }
          return true;
        });
      }

      // Transform to DTO format
      const transformedItems: CartItemDTO[] = cartItems.map(item => ({
        _id: item._id.toString(),
        userId: item.userId.toString(),
        serviceId: {
          _id: item.serviceId._id.toString(),
          name: item.serviceId.name,
          description: item.serviceId.description,
          unit: item.serviceId.unit,
          regularPrice: item.serviceId.regularPrice,
          actualPrice: item.serviceId.actualPrice
        },
        helperId: {
          _id: item.helperId._id.toString(),
          name: item.helperId.name,
          rating: item.helperId.rating
        },
        quantity: item.quantity,
        date: new Date(item.date),
        timeSlot: item.timeSlot,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));

      return {
        success: true,
        cartItems: transformedItems
      };
    } catch (error) {
      console.error('Error fetching cart items:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch cart items'
      };
    }
  }

  async getCartItem(cartItemId: string, userId: string): Promise<CartResult> {
    try {
      const cartItem = await this.cartRepository.findById(cartItemId) as any;
      
      if (!cartItem || Array.isArray(cartItem)) {
        return { success: false, error: 'Cart item not found' };
      }

      // Check authorization
      if (cartItem.userId.toString() !== userId) {
        return { success: false, error: 'Unauthorized' };
      }

      return {
        success: true,
        cartItem
      };
    } catch (error) {
      console.error('Error fetching cart item:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch cart item'
      };
    }
  }

  async updateCartItem(data: UpdateCartItemDTO): Promise<CartResult> {
    try {
      const cartItem = await this.cartRepository.findById(data.cartItemId) as any;
      
      if (!cartItem || Array.isArray(cartItem)) {
        return { success: false, error: 'Cart item not found' };
      }

      // Check authorization
      if (cartItem.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized' };
      }

      // Validate quantity
      if (data.quantity < 1) {
        return { success: false, error: 'Quantity must be at least 1' };
      }

      // Check for double booking with new quantity
      const validation = await this.checkDoubleBooking(
        cartItem.helperId.toString(),
        new Date(cartItem.date),
        cartItem.timeSlot,
        data.cartItemId
      );

      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      // Update cart item
      const updatedCartItem = await this.cartRepository.update(data.cartItemId, {
        quantity: data.quantity
      });

      return {
        success: true,
        cartItem: updatedCartItem
      };
    } catch (error) {
      console.error('Error updating cart item:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update cart item'
      };
    }
  }

  async removeFromCart(data: RemoveFromCartDTO): Promise<CartResult> {
    try {
      const cartItem = await this.cartRepository.findById(data.cartItemId) as any;
      
      if (!cartItem || Array.isArray(cartItem)) {
        return { success: false, error: 'Cart item not found' };
      }

      // Check authorization
      if (cartItem.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized' };
      }

      // Delete cart item
      await this.cartRepository.delete(data.cartItemId);

      return {
        success: true,
        cartItem: { message: 'Cart item deleted successfully' }
      };
    } catch (error) {
      console.error('Error removing from cart:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove item from cart'
      };
    }
  }

  async clearCart(data: ClearCartDTO): Promise<CartResult> {
    try {
      const result = await this.cartRepository.deleteByUserId(data.userId);
      
      return {
        success: true,
        cartItem: {
          message: 'Cart cleared successfully',
          deletedCount: result.deletedCount
        }
      };
    } catch (error) {
      console.error('Error clearing cart:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to clear cart'
      };
    }
  }

  async validateCartItem(data: AddToCartDTO): Promise<CartValidationResult> {
    try {
      // Validate basic data
      if (!data.userId || !data.serviceId || !data.helperId) {
        return { valid: false, error: 'Missing required fields' };
      }

      if (data.quantity < 1) {
        return { valid: false, error: 'Quantity must be at least 1' };
      }

      if (!['morning', 'afternoon'].includes(data.timeSlot)) {
        return { valid: false, error: 'Invalid time slot' };
      }

      // Check if date is in the future
      const bookingDate = new Date(data.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (bookingDate < today) {
        return { valid: false, error: 'Booking date cannot be in the past' };
      }

      // Check for double booking
      const doubleBookingCheck = await this.checkDoubleBooking(
        data.helperId,
        bookingDate,
        data.timeSlot
      );

      if (!doubleBookingCheck.valid) {
        return doubleBookingCheck;
      }

      return { valid: true };
    } catch (error) {
      console.error('Error validating cart item:', error);
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Validation failed'
      };
    }
  }

  async checkDoubleBooking(
    helperId: string, 
    date: Date, 
    timeSlot: string, 
    excludeCartItemId?: string
  ): Promise<CartValidationResult> {
    try {
      const conflicts: Array<{
        type: 'cart' | 'order';
        helperId: string;
        date: Date;
        timeSlot: string;
      }> = [];

      // Check existing cart items
      const cartQuery: any = {
        helperId: new Types.ObjectId(helperId),
        date: new Date(date),
        timeSlot
      };

      if (excludeCartItemId) {
        cartQuery._id = { $ne: new Types.ObjectId(excludeCartItemId) };
      }

      const existingCartItems = await Cart.find(cartQuery);
      if (existingCartItems.length > 0) {
        conflicts.push({
          type: 'cart',
          helperId,
          date: new Date(date),
          timeSlot
        });
      }

      // Check existing orders (not cancelled)
      const existingOrders = await Order.find({
        'items.helperId': new Types.ObjectId(helperId),
        'items.date': new Date(date),
        'items.timeSlot': timeSlot,
        status: { $ne: 'cancelled' }
      });

      if (existingOrders.length > 0) {
        conflicts.push({
          type: 'order',
          helperId,
          date: new Date(date),
          timeSlot
        });
      }

      if (conflicts.length > 0) {
        return {
          valid: false,
          error: 'This helper is already booked for the selected date and time slot.',
          conflicts
        };
      }

      return { valid: true };
    } catch (error) {
      console.error('Error checking double booking:', error);
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Failed to check availability'
      };
    }
  }

  async getCartSummary(userId: string): Promise<CartSummaryResult> {
    try {
      const cartItems = await this.cartRepository.findByUserId(userId) as any[];
      
      if (!cartItems || cartItems.length === 0) {
        return {
          success: true,
          summary: {
            totalItems: 0,
            totalQuantity: 0,
            estimatedTotal: 0,
            items: []
          }
        };
      }

      const totalItems = cartItems.length;
      const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
      const estimatedTotal = cartItems.reduce((sum, item) => {
        const price = item.serviceId.actualPrice || item.serviceId.regularPrice;
        return sum + (price * item.quantity);
      }, 0);

      // Transform items to DTO format
      const items: CartItemDTO[] = cartItems.map(item => ({
        _id: item._id.toString(),
        userId: item.userId.toString(),
        serviceId: {
          _id: item.serviceId._id.toString(),
          name: item.serviceId.name,
          description: item.serviceId.description,
          unit: item.serviceId.unit,
          regularPrice: item.serviceId.regularPrice,
          actualPrice: item.serviceId.actualPrice
        },
        helperId: {
          _id: item.helperId._id.toString(),
          name: item.helperId.name,
          rating: item.helperId.rating
        },
        quantity: item.quantity,
        date: new Date(item.date),
        timeSlot: item.timeSlot,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));

      return {
        success: true,
        summary: {
          totalItems,
          totalQuantity,
          estimatedTotal,
          items
        }
      };
    } catch (error) {
      console.error('Error getting cart summary:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get cart summary'
      };
    }
  }

  async moveCartToOrder(userId: string): Promise<{ success: boolean; cartItems?: any[]; error?: string }> {
    try {
      const cartItems = await this.cartRepository.findByUserId(userId);
      
      if (!cartItems || cartItems.length === 0) {
        return { success: false, error: 'No items in cart' };
      }

      // Clear cart after successful order creation
      await this.cartRepository.deleteByUserId(userId);

      return {
        success: true,
        cartItems
      };
    } catch (error) {
      console.error('Error moving cart to order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to move cart to order'
      };
    }
  }
} 