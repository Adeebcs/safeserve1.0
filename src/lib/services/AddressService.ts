import { AddressRepository } from '@/lib/repositories/AddressRepository';
import { IAddressRepository } from '@/lib/repositories/interfaces';
import { Address, IAddress } from '@/lib/models/Address';
import { Types } from 'mongoose';

// DTOs
export interface CreateAddressDTO {
  userId: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  phoneNumber: string;
  isDefault?: boolean;
}

export interface UpdateAddressDTO {
  addressId: string;
  userId: string;
  addressData: Partial<{
    street: string;
    city: string;
    state: string;
    pincode: string;
    phoneNumber: string;
    isDefault: boolean;
  }>;
}

export interface GetAddressesDTO {
  userId: string;
  page?: number;
  limit?: number;
  isDefault?: boolean;
  state?: string;
  city?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetAddressDTO {
  addressId: string;
  userId: string;
}

export interface DeleteAddressDTO {
  addressId: string;
  userId: string;
}

export interface SetDefaultAddressDTO {
  addressId: string;
  userId: string;
}

export interface ValidateAddressDTO {
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phoneNumber?: string;
}

export interface SearchAddressesDTO {
  userId: string;
  query: string;
  limit?: number;
}

export interface GetAddressStatsDTO {
  userId: string;
}

export interface ValidatePincodeDTO {
  pincode: string;
}

export interface ValidatePhoneNumberDTO {
  phoneNumber: string;
}

// Result types
export interface AddressResult {
  success: boolean;
  address?: any;
  error?: string;
}

export interface AddressesResult {
  success: boolean;
  addresses?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface AddressStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface PincodeValidationResult {
  valid: boolean;
  error?: string;
}

export interface PhoneValidationResult {
  valid: boolean;
  error?: string;
}

// Service interface
export interface IAddressService {
  // CRUD Operations
  createAddress(data: CreateAddressDTO): Promise<AddressResult>;
  getAddresses(data: GetAddressesDTO): Promise<AddressesResult>;
  getAddress(data: GetAddressDTO): Promise<AddressResult>;
  updateAddress(data: UpdateAddressDTO): Promise<AddressResult>;
  deleteAddress(data: DeleteAddressDTO): Promise<AddressResult>;

  // Address Management
  setDefaultAddress(data: SetDefaultAddressDTO): Promise<AddressResult>;
  getDefaultAddress(userId: string): Promise<AddressResult>;
  getUserAddresses(userId: string): Promise<AddressesResult>;
  searchAddresses(data: SearchAddressesDTO): Promise<AddressesResult>;

  // Validation
  validateAddress(data: ValidateAddressDTO): Promise<ValidationResult>;
  validatePincode(data: ValidatePincodeDTO): Promise<PincodeValidationResult>;
  validatePhoneNumber(data: ValidatePhoneNumberDTO): Promise<PhoneValidationResult>;

  // Statistics and Utilities
  getAddressStats(data: GetAddressStatsDTO): Promise<AddressStatsResult>;
  formatAddressForResponse(address: any): any;
  formatFullAddress(address: any): string;
  hasDefaultAddress(userId: string): Promise<boolean>;
  getAddressCount(userId: string): Promise<number>;
  getStatesList(): string[];
  getCitiesByState(state: string): string[];
}

// Service implementation
export class AddressService implements IAddressService {
  private addressRepository: IAddressRepository;

  constructor(addressRepository?: IAddressRepository) {
    this.addressRepository = addressRepository || new AddressRepository();
  }

  // CRUD Operations
  async createAddress(data: CreateAddressDTO): Promise<AddressResult> {
    try {
      // Validate address data
      const validation = await this.validateAddress(data);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid address data'
        };
      }

      // Check if this will be the first address (auto-set as default)
      const addressCount = await this.getAddressCount(data.userId);
      const isDefault = data.isDefault || addressCount === 0;

      const addressData = {
        userId: new Types.ObjectId(data.userId),
        street: data.street.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        pincode: data.pincode.trim(),
        phoneNumber: data.phoneNumber.trim(),
        isDefault
      };

      const address = await this.addressRepository.create(addressData);
      const formattedAddress = this.formatAddressForResponse(address);

      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error creating address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create address'
      };
    }
  }

  async getAddresses(data: GetAddressesDTO): Promise<AddressesResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      let query: any = { userId: new Types.ObjectId(data.userId) };

      if (data.isDefault !== undefined) query.isDefault = data.isDefault;
      if (data.state) query.state = { $regex: data.state, $options: 'i' };
      if (data.city) query.city = { $regex: data.city, $options: 'i' };

      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.isDefault = -1; // Default addresses first
        sort.createdAt = -1; // Then by creation date
      }

      const [addresses, total] = await Promise.all([
        Address.find(query)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        Address.countDocuments(query)
      ]);

      const formattedAddresses = addresses.map(address => this.formatAddressForResponse(address));

      return {
        success: true,
        addresses: formattedAddresses,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting addresses:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get addresses'
      };
    }
  }

  async getAddress(data: GetAddressDTO): Promise<AddressResult> {
    try {
      const address = await this.addressRepository.findById(data.addressId) as any;
      
      if (!address || Array.isArray(address)) {
        return { success: false, error: 'Address not found' };
      }

      if (address.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to access this address' };
      }

      const formattedAddress = this.formatAddressForResponse(address);
      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error getting address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get address'
      };
    }
  }

  async updateAddress(data: UpdateAddressDTO): Promise<AddressResult> {
    try {
      // Check if address exists and belongs to user
      const existingAddress = await this.addressRepository.findById(data.addressId) as any;
      if (!existingAddress || Array.isArray(existingAddress)) {
        return { success: false, error: 'Address not found' };
      }

      if (existingAddress.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to update this address' };
      }

      // Validate update data
      const validation = await this.validateAddress(data.addressData);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid address data'
        };
      }

      // Update address
      const address = await this.addressRepository.update(data.addressId, data.addressData);
      
      if (!address) {
        return { success: false, error: 'Failed to update address' };
      }

      const formattedAddress = this.formatAddressForResponse(address);
      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error updating address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update address'
      };
    }
  }

  async deleteAddress(data: DeleteAddressDTO): Promise<AddressResult> {
    try {
      // Check if address exists and belongs to user
      const existingAddress = await this.addressRepository.findById(data.addressId) as any;
      if (!existingAddress || Array.isArray(existingAddress)) {
        return { success: false, error: 'Address not found' };
      }

      if (existingAddress.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to delete this address' };
      }

      // Check if this is the last address
      const addressCount = await this.getAddressCount(data.userId);
      if (addressCount === 1) {
        return { success: false, error: 'Cannot delete the last address' };
      }

      const address = await this.addressRepository.delete(data.addressId);
      
      if (!address) {
        return { success: false, error: 'Failed to delete address' };
      }

      // If deleted address was default, set another address as default
      if (existingAddress.isDefault) {
        const remainingAddresses = await Address.find({ userId: new Types.ObjectId(data.userId) })
          .sort({ createdAt: -1 })
          .limit(1)
          .lean();
        
        if (remainingAddresses.length > 0) {
          await this.addressRepository.setDefault(data.userId, (remainingAddresses[0] as any)._id.toString());
        }
      }

      const formattedAddress = this.formatAddressForResponse(address);
      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error deleting address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete address'
      };
    }
  }

  // Address Management
  async setDefaultAddress(data: SetDefaultAddressDTO): Promise<AddressResult> {
    try {
      // Check if address exists and belongs to user
      const existingAddress = await this.addressRepository.findById(data.addressId) as any;
      if (!existingAddress || Array.isArray(existingAddress)) {
        return { success: false, error: 'Address not found' };
      }

      if (existingAddress.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to modify this address' };
      }

      const address = await this.addressRepository.setDefault(data.userId, data.addressId);
      
      if (!address) {
        return { success: false, error: 'Failed to set default address' };
      }

      const formattedAddress = this.formatAddressForResponse(address);
      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error setting default address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to set default address'
      };
    }
  }

  async getDefaultAddress(userId: string): Promise<AddressResult> {
    try {
      const address = await Address.findOne({ 
        userId: new Types.ObjectId(userId), 
        isDefault: true 
      }).lean();

      if (!address) {
        return { success: false, error: 'No default address found' };
      }

      const formattedAddress = this.formatAddressForResponse(address);
      return { success: true, address: formattedAddress };
    } catch (error) {
      console.error('Error getting default address:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get default address'
      };
    }
  }

  async getUserAddresses(userId: string): Promise<AddressesResult> {
    return this.getAddresses({ userId });
  }

  async searchAddresses(data: SearchAddressesDTO): Promise<AddressesResult> {
    try {
      const limit = data.limit || 10;
      const query = {
        userId: new Types.ObjectId(data.userId),
        $or: [
          { street: { $regex: data.query, $options: 'i' } },
          { city: { $regex: data.query, $options: 'i' } },
          { state: { $regex: data.query, $options: 'i' } },
          { pincode: { $regex: data.query, $options: 'i' } }
        ]
      };

      const addresses = await Address.find(query)
        .sort({ isDefault: -1, createdAt: -1 })
        .limit(limit)
        .lean();

      const formattedAddresses = addresses.map(address => this.formatAddressForResponse(address));

      return {
        success: true,
        addresses: formattedAddresses
      };
    } catch (error) {
      console.error('Error searching addresses:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search addresses'
      };
    }
  }

  // Validation
  async validateAddress(data: ValidateAddressDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    if (data.street !== undefined) {
      if (!data.street || data.street.trim().length < 5) {
        errors.push('Street address must be at least 5 characters long');
      }
      if (data.street && data.street.trim().length > 200) {
        errors.push('Street address must be less than 200 characters');
      }
    }

    if (data.city !== undefined) {
      if (!data.city || data.city.trim().length < 2) {
        errors.push('City must be at least 2 characters long');
      }
      if (data.city && data.city.trim().length > 50) {
        errors.push('City must be less than 50 characters');
      }
    }

    if (data.state !== undefined) {
      if (!data.state || data.state.trim().length < 2) {
        errors.push('State must be at least 2 characters long');
      }
      if (data.state && data.state.trim().length > 50) {
        errors.push('State must be less than 50 characters');
      }
    }

    if (data.pincode !== undefined) {
      const pincodeValidation = await this.validatePincode({ pincode: data.pincode });
      if (!pincodeValidation.valid) {
        errors.push(pincodeValidation.error || 'Invalid pincode');
      }
    }

    if (data.phoneNumber !== undefined) {
      const phoneValidation = await this.validatePhoneNumber({ phoneNumber: data.phoneNumber });
      if (!phoneValidation.valid) {
        errors.push(phoneValidation.error || 'Invalid phone number');
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async validatePincode(data: ValidatePincodeDTO): Promise<PincodeValidationResult> {
    const pincodeRegex = /^\d{6}$/;
    
    if (!data.pincode) {
      return { valid: false, error: 'Pincode is required' };
    }

    if (!pincodeRegex.test(data.pincode)) {
      return { valid: false, error: 'Pincode must be exactly 6 digits' };
    }

    return { valid: true };
  }

  async validatePhoneNumber(data: ValidatePhoneNumberDTO): Promise<PhoneValidationResult> {
    const phoneRegex = /^\d{10}$/;
    
    if (!data.phoneNumber) {
      return { valid: false, error: 'Phone number is required' };
    }

    if (!phoneRegex.test(data.phoneNumber)) {
      return { valid: false, error: 'Phone number must be exactly 10 digits' };
    }

    return { valid: true };
  }

  // Statistics and Utilities
  async getAddressStats(data: GetAddressStatsDTO): Promise<AddressStatsResult> {
    try {
      const [totalAddresses, defaultAddress, statesCount, citiesCount] = await Promise.all([
        Address.countDocuments({ userId: new Types.ObjectId(data.userId) }),
        Address.findOne({ userId: new Types.ObjectId(data.userId), isDefault: true }).lean(),
        Address.distinct('state', { userId: new Types.ObjectId(data.userId) }),
        Address.distinct('city', { userId: new Types.ObjectId(data.userId) })
      ]);

      return {
        success: true,
        stats: {
          totalAddresses,
          hasDefaultAddress: !!defaultAddress,
          uniqueStates: statesCount.length,
          uniqueCities: citiesCount.length,
          states: statesCount,
          cities: citiesCount
        }
      };
    } catch (error) {
      console.error('Error getting address stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get address stats'
      };
    }
  }

  formatAddressForResponse(address: any): any {
    if (!address) return null;

    return {
      _id: address._id,
      userId: address.userId,
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      phoneNumber: address.phoneNumber,
      isDefault: address.isDefault,
      createdAt: address.createdAt,
      updatedAt: address.updatedAt,
      fullAddress: this.formatFullAddress(address)
    };
  }

  formatFullAddress(address: any): string {
    if (!address) return '';

    const parts = [
      address.street,
      address.city,
      address.state,
      address.pincode
    ].filter(part => part && part.trim());

    return parts.join(', ');
  }

  async hasDefaultAddress(userId: string): Promise<boolean> {
    try {
      const count = await Address.countDocuments({ 
        userId: new Types.ObjectId(userId), 
        isDefault: true 
      });
      return count > 0;
    } catch (error) {
      console.error('Error checking default address:', error);
      return false;
    }
  }

  async getAddressCount(userId: string): Promise<number> {
    try {
      return await Address.countDocuments({ userId: new Types.ObjectId(userId) });
    } catch (error) {
      console.error('Error getting address count:', error);
      return 0;
    }
  }

  getStatesList(): string[] {
    return [
      'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
      'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
      'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
      'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
      'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
      'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
      'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Dadra and Nagar Haveli',
      'Daman and Diu', 'Lakshadweep', 'Puducherry', 'Andaman and Nicobar Islands'
    ];
  }

  getCitiesByState(state: string): string[] {
    // This is a simplified list - in a real application, you might want to use an API
    const cityMap: { [key: string]: string[] } = {
      'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'],
      'Delhi': ['New Delhi', 'Delhi Cantonment', 'Civil Lines'],
      'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
      'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Vellore'],
      'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
      'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj'],
      'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
      'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad', 'Khammam'],
      'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam'],
      'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala']
    };

    return cityMap[state] || [];
  }
} 