import { CategoryRepository } from '@/lib/repositories/CategoryRepository';
import { ICategoryRepository } from '@/lib/repositories/interfaces';
import { ICategory } from '@/lib/models/Category';

// Interface for Category Service
export interface ICategoryService {
  // Basic CRUD operations
  createCategory(categoryData: CreateCategoryData): Promise<CategoryResult>;
  getCategoryById(id: string): Promise<CategoryResult>;
  getAllCategories(): Promise<CategoriesResult>;
  updateCategory(id: string, updateData: UpdateCategoryData): Promise<CategoryResult>;
  deleteCategory(id: string): Promise<CategoryResult>;
  
  // Admin operations
  getCategoriesWithPagination(page: number, limit: number, search?: string): Promise<CategoriesWithPaginationResult>;
  softDeleteCategory(id: string): Promise<CategoryResult>;
  restoreCategory(id: string): Promise<CategoryResult>;
  
  // Utility operations
  getActiveCategories(): Promise<CategoriesResult>;
  validateCategoryData(categoryData: CreateCategoryData): ValidationResult;
  searchCategories(searchTerm: string): Promise<CategoriesResult>;
}

// Data transfer objects
export interface CreateCategoryData {
  name: string;
  description?: string;
  icon?: string;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
  icon?: string;
  isDeleted?: boolean;
}

// Result interfaces
export interface CategoryResult {
  success: boolean;
  data?: ICategory;
  error?: string;
}

export interface CategoriesResult {
  success: boolean;
  data?: ICategory[];
  error?: string;
}

export interface CategoriesWithPaginationResult {
  success: boolean;
  data?: {
    categories: ICategory[];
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

// Category Service Implementation
export class CategoryService implements ICategoryService {
  private categoryRepository: ICategoryRepository;

  constructor(categoryRepository?: ICategoryRepository) {
    this.categoryRepository = categoryRepository || new CategoryRepository();
  }

  async createCategory(categoryData: CreateCategoryData): Promise<CategoryResult> {
    try {
      // Validate input data
      const validation = this.validateCategoryData(categoryData);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', ')
        };
      }

      // Check if category with same name already exists
      const existingCategory = await this.categoryRepository.findAll() as unknown as ICategory[];
      const nameExists = Array.isArray(existingCategory) && existingCategory.some(cat => 
        cat.name.toLowerCase() === categoryData.name.toLowerCase() && !cat.isDeleted
      );

      if (nameExists) {
        return {
          success: false,
          error: 'Category with this name already exists'
        };
      }

      // Create category
      const category = await this.categoryRepository.create({
        ...categoryData,
        isDeleted: false
      }) as unknown as ICategory;

      return {
        success: true,
        data: category
      };
    } catch (error) {
      console.error('Error creating category:', error);
      return {
        success: false,
        error: 'Failed to create category'
      };
    }
  }

  async getCategoryById(id: string): Promise<CategoryResult> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Category ID is required'
        };
      }

      const category = await this.categoryRepository.findById(id) as unknown as ICategory;
      
      if (!category) {
        return {
          success: false,
          error: 'Category not found'
        };
      }

      return {
        success: true,
        data: category
      };
    } catch (error) {
      console.error('Error fetching category:', error);
      return {
        success: false,
        error: 'Failed to fetch category'
      };
    }
  }

  async getAllCategories(): Promise<CategoriesResult> {
    try {
      const categories = await this.categoryRepository.findAll() as unknown as ICategory[];
      
      return {
        success: true,
        data: Array.isArray(categories) ? categories : []
      };
    } catch (error) {
      console.error('Error fetching categories:', error);
      return {
        success: false,
        error: 'Failed to fetch categories'
      };
    }
  }

  async updateCategory(id: string, updateData: UpdateCategoryData): Promise<CategoryResult> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Category ID is required'
        };
      }

      // Check if category exists
      const existingCategory = await this.categoryRepository.findById(id) as unknown as ICategory;
      if (!existingCategory) {
        return {
          success: false,
          error: 'Category not found'
        };
      }

      // If updating name, check for duplicates
      let nameExists = false;
      if (updateData.name) {
        const allCategories = await this.categoryRepository.findAll() as unknown as ICategory[];
        nameExists = Array.isArray(allCategories) && allCategories.some(cat => 
          cat.name.toLowerCase() === updateData.name!.toLowerCase() && 
          String(cat._id) !== id && 
          !cat.isDeleted
        );
      }

      if (nameExists) {
        return {
          success: false,
          error: 'Category with this name already exists'
        };
      }

      // Update category
      const updatedCategory = await this.categoryRepository.update(id, updateData) as unknown as ICategory;
      
      if (!updatedCategory) {
        return {
          success: false,
          error: 'Failed to update category'
        };
      }

      return {
        success: true,
        data: updatedCategory
      };
    } catch (error) {
      console.error('Error updating category:', error);
      return {
        success: false,
        error: 'Failed to update category'
      };
    }
  }

  async deleteCategory(id: string): Promise<CategoryResult> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Category ID is required'
        };
      }

      // Check if category exists
      const existingCategory = await this.categoryRepository.findById(id) as unknown as ICategory;
      if (!existingCategory) {
        return {
          success: false,
          error: 'Category not found'
        };
      }

      // Perform hard delete
      const deletedCategory = await this.categoryRepository.delete(id) as unknown as ICategory;
      
      if (!deletedCategory) {
        return {
          success: false,
          error: 'Failed to delete category'
        };
      }

      return {
        success: true,
        data: deletedCategory
      };
    } catch (error) {
      console.error('Error deleting category:', error);
      return {
        success: false,
        error: 'Failed to delete category'
      };
    }
  }

  async getCategoriesWithPagination(page: number, limit: number, search?: string): Promise<CategoriesWithPaginationResult> {
    try {
      // Validate pagination parameters
      if (page < 1) page = 1;
      if (limit < 1 || limit > 100) limit = 10;

      const skip = (page - 1) * limit;

      // Get all categories for filtering
      let allCategories = await this.categoryRepository.findAll() as unknown as ICategory[];

      // Apply search filter if provided
      if (search && search.trim()) {
        const searchLower = search.toLowerCase();
        allCategories = allCategories.filter(cat => 
          cat.name.toLowerCase().includes(searchLower) ||
          (cat.description && cat.description.toLowerCase().includes(searchLower))
        );
      }

      // Apply pagination
      const total = allCategories.length;
      const categories = allCategories.slice(skip, skip + limit);

      return {
        success: true,
        data: {
          categories,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          }
        }
      };
    } catch (error) {
      console.error('Error fetching categories with pagination:', error);
      return {
        success: false,
        error: 'Failed to fetch categories'
      };
    }
  }

  async softDeleteCategory(id: string): Promise<CategoryResult> {
    try {
      return await this.updateCategory(id, { isDeleted: true });
    } catch (error) {
      console.error('Error soft deleting category:', error);
      return {
        success: false,
        error: 'Failed to soft delete category'
      };
    }
  }

  async restoreCategory(id: string): Promise<CategoryResult> {
    try {
      return await this.updateCategory(id, { isDeleted: false });
    } catch (error) {
      console.error('Error restoring category:', error);
      return {
        success: false,
        error: 'Failed to restore category'
      };
    }
  }

  async getActiveCategories(): Promise<CategoriesResult> {
    try {
      const categories = await this.categoryRepository.findActive() as unknown as ICategory[];
      
      return {
        success: true,
        data: Array.isArray(categories) ? categories : []
      };
    } catch (error) {
      console.error('Error fetching active categories:', error);
      return {
        success: false,
        error: 'Failed to fetch active categories'
      };
    }
  }

  validateCategoryData(categoryData: CreateCategoryData): ValidationResult {
    const errors: string[] = [];

    // Validate name
    if (!categoryData.name || categoryData.name.trim().length === 0) {
      errors.push('Category name is required');
    } else if (categoryData.name.trim().length < 2) {
      errors.push('Category name must be at least 2 characters long');
    } else if (categoryData.name.trim().length > 50) {
      errors.push('Category name must be less than 50 characters');
    }

    // Validate description (optional)
    if (categoryData.description && categoryData.description.length > 500) {
      errors.push('Category description must be less than 500 characters');
    }

    // Validate icon (optional)
    if (categoryData.icon && categoryData.icon.length > 100) {
      errors.push('Category icon URL must be less than 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  async searchCategories(searchTerm: string): Promise<CategoriesResult> {
    try {
      if (!searchTerm || searchTerm.trim().length === 0) {
        return await this.getAllCategories();
      }

      const allCategories = await this.categoryRepository.findAll() as unknown as ICategory[];
      const searchLower = searchTerm.toLowerCase();
      
      const filteredCategories = allCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchLower) ||
        (cat.description && cat.description.toLowerCase().includes(searchLower))
      );

      return {
        success: true,
        data: filteredCategories
      };
    } catch (error) {
      console.error('Error searching categories:', error);
      return {
        success: false,
        error: 'Failed to search categories'
      };
    }
  }
} 