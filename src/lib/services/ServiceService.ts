import { ServiceRepository } from '@/lib/repositories/ServiceRepository';
import { IServiceRepository } from '@/lib/repositories/interfaces';
import { IService } from '@/lib/models/Services';
import { Types } from 'mongoose';

// Interface for Service Service
export interface IServiceService {
  createService(data: CreateServiceData): Promise<ServiceResult>;
  getServiceById(id: string): Promise<ServiceResult>;
  getAllServices(): Promise<ServicesResult>;
  updateService(id: string, updateData: UpdateServiceData): Promise<ServiceResult>;
  deleteService(id: string): Promise<ServiceResult>;
  getServicesWithPagination(page: number, limit: number, search?: string, categoryId?: string): Promise<ServicesWithPaginationResult>;
  getServicesByCategory(categoryId: string): Promise<ServicesResult>;
  softDeleteService(id: string): Promise<ServiceResult>;
  restoreService(id: string): Promise<ServiceResult>;
  validateServiceData(data: CreateServiceData): ValidationResult;
}

// DTOs
export interface CreateServiceData {
  name: string;
  description?: string;
  unit: string;
  regularPrice: number;
  actualPrice?: number;
  categoryId: string | Types.ObjectId;
  icon?: string;
}

export interface UpdateServiceData {
  name?: string;
  description?: string;
  unit?: string;
  regularPrice?: number;
  actualPrice?: number;
  categoryId?: string | Types.ObjectId;
  isDeleted?: boolean;
  icon?: string;
}

// Result types
export interface ServiceResult {
  success: boolean;
  data?: IService;
  error?: string;
}

export interface ServicesResult {
  success: boolean;
  data?: IService[];
  error?: string;
}

export interface ServicesWithPaginationResult {
  success: boolean;
  data?: {
    services: IService[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
  error?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ServiceService implements IServiceService {
  private serviceRepository: IServiceRepository;

  constructor(serviceRepository?: IServiceRepository) {
    this.serviceRepository = serviceRepository || new ServiceRepository();
  }

  async createService(data: CreateServiceData): Promise<ServiceResult> {
    try {
      const validation = this.validateServiceData(data);
      if (!validation.isValid) {
        return { success: false, error: validation.errors.join(', ') };
      }
      
      console.log('Calling findByNameAndCategory with:', data.name, String(data.categoryId));
      
      // Direct DB duplicate check
      const duplicate = await this.serviceRepository.findByNameAndCategory(
        data.name,
        String(data.categoryId)
      );
      if (duplicate) {
        return { success: false, error: 'Service with this name already exists in the category' };
      }
      const service = await this.serviceRepository.create({ ...data, isDeleted: false }) as unknown as IService;
      return { success: true, data: service };
    } catch (error) {
      console.error('Error creating service:', error);
      return { success: false, error: 'Failed to create service' };
    }
  }

  async getServiceById(id: string): Promise<ServiceResult> {
    try {
      if (!id) return { success: false, error: 'Service ID is required' };
      const service = await this.serviceRepository.findById(id) as unknown as IService;
      if (!service) return { success: false, error: 'Service not found' };
      return { success: true, data: service };
    } catch (error) {
      console.error('Error fetching service:', error);
      return { success: false, error: 'Failed to fetch service' };
    }
  }

  async getAllServices(): Promise<ServicesResult> {
    try {
      const services = await this.serviceRepository.findAll() as unknown as IService[];
      return { success: true, data: Array.isArray(services) ? services : [] };
    } catch (error) {
      console.error('Error fetching services:', error);
      return { success: false, error: 'Failed to fetch services' };
    }
  }

  async updateService(id: string, updateData: UpdateServiceData): Promise<ServiceResult> {
    try {
      if (!id) return { success: false, error: 'Service ID is required' };
      const existing = await this.serviceRepository.findById(id) as unknown as IService;
      if (!existing) return { success: false, error: 'Service not found' };
      
      // Direct DB duplicate check
      const newName = updateData.name ?? existing.name;
      const newCategoryId = updateData.categoryId ?? existing.categoryId;
      
      console.log('Calling findByNameAndCategory for update with:', newName, String(newCategoryId), id);
      
      const duplicate = await this.serviceRepository.findByNameAndCategory(
        newName,
        String(newCategoryId),
        id
      );
      if (duplicate) {
        return { success: false, error: 'Service with this name already exists in the category' };
      }
      const updated = await this.serviceRepository.update(id, updateData) as unknown as IService;
      if (!updated) return { success: false, error: 'Failed to update service' };
      return { success: true, data: updated };
    } catch (error) {
      console.error('Error updating service:', error);
      return { success: false, error: 'Failed to update service' };
    }
  }

  async deleteService(id: string): Promise<ServiceResult> {
    try {
      if (!id) return { success: false, error: 'Service ID is required' };
      const existing = await this.serviceRepository.findById(id) as unknown as IService;
      if (!existing) return { success: false, error: 'Service not found' };
      const deleted = await this.serviceRepository.delete(id) as unknown as IService;
      if (!deleted) return { success: false, error: 'Failed to delete service' };
      return { success: true, data: deleted };
    } catch (error) {
      console.error('Error deleting service:', error);
      return { success: false, error: 'Failed to delete service' };
    }
  }

  async getServicesWithPagination(page: number, limit: number, search?: string, categoryId?: string): Promise<ServicesWithPaginationResult> {
    try {
      if (page < 1) page = 1;
      if (limit < 1 || limit > 100) limit = 9;
      let allServices = await this.serviceRepository.findAll() as unknown as IService[];
      if (search && search.trim()) {
        const searchLower = search.toLowerCase();
        allServices = allServices.filter(s =>
          s.name.toLowerCase().includes(searchLower) ||
          (s.description && s.description.toLowerCase().includes(searchLower))
        );
      }
      if (categoryId && categoryId !== 'all') {
        allServices = allServices.filter(s => {
          // Handle both object and string cases for categoryId
          const serviceCatId = typeof s.categoryId === 'object' && s.categoryId !== null
            ? String(s.categoryId._id)
            : String(s.categoryId);
          return serviceCatId === String(categoryId);
        });
      }
      const total = allServices.length;
      const services = allServices.slice((page - 1) * limit, page * limit);
      return {
        success: true,
        data: {
          services,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        }
      };
    } catch (error) {
      console.error('Error fetching services with pagination:', error);
      return { success: false, error: 'Failed to fetch services' };
    }
  }

  async getServicesByCategory(categoryId: string): Promise<ServicesResult> {
    try {
      if (!categoryId) return { success: false, error: 'Category ID is required' };
      const services = await this.serviceRepository.findByCategory(categoryId) as unknown as IService[];
      return { success: true, data: Array.isArray(services) ? services : [] };
    } catch (error) {
      console.error('Error fetching services by category:', error);
      return { success: false, error: 'Failed to fetch services by category' };
    }
  }

  async softDeleteService(id: string): Promise<ServiceResult> {
    try {
      return await this.updateService(id, { isDeleted: true });
    } catch (error) {
      console.error('Error soft deleting service:', error);
      return { success: false, error: 'Failed to soft delete service' };
    }
  }

  async restoreService(id: string): Promise<ServiceResult> {
    try {
      return await this.updateService(id, { isDeleted: false });
    } catch (error) {
      console.error('Error restoring service:', error);
      return { success: false, error: 'Failed to restore service' };
    }
  }

  validateServiceData(data: CreateServiceData): ValidationResult {
    const errors: string[] = [];
    if (!data.name || data.name.trim().length < 2) {
      errors.push('Service name is required and must be at least 2 characters');
    }
    if (!data.unit || data.unit.trim().length < 1) {
      errors.push('Unit is required');
    }
    if (!data.regularPrice || data.regularPrice <= 0) {
      errors.push('Regular price must be greater than 0');
    }
    if (!data.categoryId) {
      errors.push('Category is required');
    }
    return { isValid: errors.length === 0, errors };
  }
} 