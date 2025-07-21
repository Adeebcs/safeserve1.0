import { ReviewRepository } from '@/lib/repositories/ReviewRepository';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { ServiceRepository } from '@/lib/repositories/ServiceRepository';
import { IReviewRepository, IUserRepository, IServiceRepository } from '@/lib/repositories/interfaces';
import { Review, IReview } from '@/lib/models/Review';
import { User } from '@/lib/models/User';
import { Service } from '@/lib/models/Services';
import { Order } from '@/lib/models/Order';
import { Types } from 'mongoose';

// DTOs
export interface CreateReviewDTO {
  userId: string;
  serviceId: string;
  helperId: string;
  rating: number;
  review: string;
}

export interface UpdateReviewDTO {
  reviewId: string;
  userId: string;
  reviewData: Partial<{
    rating: number;
    review: string;
  }>;
}

export interface GetReviewsDTO {
  page?: number;
  limit?: number;
  serviceId?: string;
  helperId?: string;
  userId?: string;
  rating?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetReviewDTO {
  reviewId: string;
}

export interface DeleteReviewDTO {
  reviewId: string;
  userId: string;
}

export interface GetReviewStatsDTO {
  serviceId?: string;
  helperId?: string;
}

export interface ValidateReviewDTO {
  userId: string;
  serviceId: string;
  helperId: string;
  rating?: number;
  review?: string;
}

export interface CheckReviewEligibilityDTO {
  userId: string;
  serviceId: string;
  helperId: string;
}

// Result types
export interface ReviewResult {
  success: boolean;
  review?: any;
  error?: string;
}

export interface ReviewsResult {
  success: boolean;
  reviews?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface ReviewStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface EligibilityResult {
  eligible: boolean;
  reason?: string;
  existingReview?: any;
}

export interface RatingResult {
  success: boolean;
  averageRating?: number;
  totalReviews?: number;
  ratingDistribution?: any;
  error?: string;
}

// Service interface
export interface IReviewService {
  createReview(data: CreateReviewDTO): Promise<ReviewResult>;
  getReviews(data: GetReviewsDTO): Promise<ReviewsResult>;
  getReview(data: GetReviewDTO): Promise<ReviewResult>;
  updateReview(data: UpdateReviewDTO): Promise<ReviewResult>;
  deleteReview(data: DeleteReviewDTO): Promise<ReviewResult>;
  getReviewsByService(serviceId: string): Promise<ReviewsResult>;
  getReviewsByHelper(helperId: string): Promise<ReviewsResult>;
  getReviewsByUser(userId: string): Promise<ReviewsResult>;
  calculateAverageRating(serviceId?: string, helperId?: string): Promise<RatingResult>;
  updateHelperRating(helperId: string): Promise<RatingResult>;
  updateServiceRating(serviceId: string): Promise<RatingResult>;
  validateReview(data: ValidateReviewDTO): Promise<ValidationResult>;
  checkReviewEligibility(data: CheckReviewEligibilityDTO): Promise<EligibilityResult>;
  canUserReview(userId: string, serviceId: string, helperId: string): Promise<boolean>;
  getReviewStats(data: GetReviewStatsDTO): Promise<ReviewStatsResult>;
  formatReviewForResponse(review: any): any;
  hasUserReviewed(userId: string, serviceId: string, helperId: string): Promise<boolean>;
}

// Service implementation
export class ReviewService implements IReviewService {
  private reviewRepository: IReviewRepository;
  private userRepository: IUserRepository;
  private serviceRepository: IServiceRepository;

  constructor(
    reviewRepository?: IReviewRepository,
    userRepository?: IUserRepository,
    serviceRepository?: IServiceRepository
  ) {
    this.reviewRepository = reviewRepository || new ReviewRepository();
    this.userRepository = userRepository || new UserRepository();
    this.serviceRepository = serviceRepository || new ServiceRepository();
  }

  async createReview(data: CreateReviewDTO): Promise<ReviewResult> {
    try {
      const eligibility = await this.checkReviewEligibility({
        userId: data.userId,
        serviceId: data.serviceId,
        helperId: data.helperId
      });

      if (!eligibility.eligible) {
        return { success: false, error: eligibility.reason || 'Not eligible to review' };
      }

      const validation = await this.validateReview(data);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid review data'
        };
      }

      const existingReview = await this.hasUserReviewed(data.userId, data.serviceId, data.helperId);
      if (existingReview) {
        return { success: false, error: 'You have already reviewed this service with this helper' };
      }

      const reviewData = {
        userId: new Types.ObjectId(data.userId),
        serviceId: new Types.ObjectId(data.serviceId),
        helperId: new Types.ObjectId(data.helperId),
        rating: data.rating,
        review: data.review
      };

      const review = await this.reviewRepository.create(reviewData);
      const formattedReview = this.formatReviewForResponse(review);

      return { success: true, review: formattedReview };
    } catch (error) {
      console.error('Error creating review:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create review'
      };
    }
  }

  async getReviews(data: GetReviewsDTO): Promise<ReviewsResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      let query: any = {};

      if (data.serviceId) query.serviceId = new Types.ObjectId(data.serviceId);
      if (data.helperId) query.helperId = new Types.ObjectId(data.helperId);
      if (data.userId) query.userId = new Types.ObjectId(data.userId);
      if (data.rating) query.rating = data.rating;

      const sort: any = {};
      if (data.sortBy) {
        sort[data.sortBy] = data.sortOrder === 'desc' ? -1 : 1;
      } else {
        sort.createdAt = -1;
      }

      const [reviews, total] = await Promise.all([
        Review.find(query)
          .populate('userId', 'name avatar')
          .populate('serviceId', 'name')
          .populate('helperId', 'name avatar')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        Review.countDocuments(query)
      ]);

      const formattedReviews = reviews.map(review => this.formatReviewForResponse(review));

      return {
        success: true,
        reviews: formattedReviews,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error getting reviews:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get reviews'
      };
    }
  }

  async getReview(data: GetReviewDTO): Promise<ReviewResult> {
    try {
      const review = await Review.findById(data.reviewId)
        .populate('userId', 'name avatar')
        .populate('serviceId', 'name')
        .populate('helperId', 'name avatar')
        .lean();
      
      if (!review) {
        return { success: false, error: 'Review not found' };
      }

      const formattedReview = this.formatReviewForResponse(review);
      return { success: true, review: formattedReview };
    } catch (error) {
      console.error('Error getting review:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get review'
      };
    }
  }

  async updateReview(data: UpdateReviewDTO): Promise<ReviewResult> {
    try {
      const existingReview = await Review.findById(data.reviewId);
      if (!existingReview) {
        return { success: false, error: 'Review not found' };
      }

      if (existingReview.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to update this review' };
      }

      const validation = await this.validateReview({
        userId: data.userId,
        serviceId: existingReview.serviceId.toString(),
        helperId: existingReview.helperId.toString(),
        ...data.reviewData
      });

      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.errors?.join(', ') || 'Invalid review data'
        };
      }

      const review = await this.reviewRepository.update(data.reviewId, data.reviewData);
      
      if (!review) {
        return { success: false, error: 'Failed to update review' };
      }

      const formattedReview = this.formatReviewForResponse(review);
      return { success: true, review: formattedReview };
    } catch (error) {
      console.error('Error updating review:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update review'
      };
    }
  }

  async deleteReview(data: DeleteReviewDTO): Promise<ReviewResult> {
    try {
      const existingReview = await Review.findById(data.reviewId);
      if (!existingReview) {
        return { success: false, error: 'Review not found' };
      }

      if (existingReview.userId.toString() !== data.userId) {
        return { success: false, error: 'Unauthorized to delete this review' };
      }

      const review = await this.reviewRepository.delete(data.reviewId);
      
      if (!review) {
        return { success: false, error: 'Failed to delete review' };
      }

      const formattedReview = this.formatReviewForResponse(review);
      return { success: true, review: formattedReview };
    } catch (error) {
      console.error('Error deleting review:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete review'
      };
    }
  }

  async getReviewsByService(serviceId: string): Promise<ReviewsResult> {
    return this.getReviews({ serviceId });
  }

  async getReviewsByHelper(helperId: string): Promise<ReviewsResult> {
    return this.getReviews({ helperId });
  }

  async getReviewsByUser(userId: string): Promise<ReviewsResult> {
    return this.getReviews({ userId });
  }

  async calculateAverageRating(serviceId?: string, helperId?: string): Promise<RatingResult> {
    try {
      let query: any = {};

      if (serviceId) query.serviceId = new Types.ObjectId(serviceId);
      if (helperId) query.helperId = new Types.ObjectId(helperId);

      const reviews = await Review.find(query);
      
      if (reviews.length === 0) {
        return {
          success: true,
          averageRating: 0,
          totalReviews: 0,
          ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        };
      }

      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      reviews.forEach(review => {
        ratingDistribution[review.rating as keyof typeof ratingDistribution]++;
      });

      return {
        success: true,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: reviews.length,
        ratingDistribution
      };
    } catch (error) {
      console.error('Error calculating average rating:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to calculate average rating'
      };
    }
  }

  async updateHelperRating(helperId: string): Promise<RatingResult> {
    try {
      const result = await this.calculateAverageRating(undefined, helperId);
      
      if (result.success) {
        await User.findByIdAndUpdate(helperId, {
          rating: result.averageRating,
          totalRatings: result.totalReviews
        });
      }

      return result;
    } catch (error) {
      console.error('Error updating helper rating:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update helper rating'
      };
    }
  }

  async updateServiceRating(serviceId: string): Promise<RatingResult> {
    try {
      const result = await this.calculateAverageRating(serviceId);
      
      if (result.success) {
        await Service.findByIdAndUpdate(serviceId, {
          rating: result.averageRating,
          totalRatings: result.totalReviews
        });
      }

      return result;
    } catch (error) {
      console.error('Error updating service rating:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update service rating'
      };
    }
  }

  async validateReview(data: ValidateReviewDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    if (data.rating !== undefined) {
      if (data.rating < 1 || data.rating > 5) {
        errors.push('Rating must be between 1 and 5');
      }
      if (!Number.isInteger(data.rating)) {
        errors.push('Rating must be a whole number');
      }
    }

    if (data.review !== undefined) {
      if (data.review.trim().length < 10) {
        errors.push('Review must be at least 10 characters long');
      }
      if (data.review.trim().length > 1000) {
        errors.push('Review must be less than 1000 characters');
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  async checkReviewEligibility(data: CheckReviewEligibilityDTO): Promise<EligibilityResult> {
    try {
      const existingReview = await Review.findOne({
        userId: new Types.ObjectId(data.userId),
        serviceId: new Types.ObjectId(data.serviceId),
        helperId: new Types.ObjectId(data.helperId)
      });

      if (existingReview) {
        return {
          eligible: false,
          reason: 'You have already reviewed this service with this helper',
          existingReview
        };
      }

      return { eligible: true };
    } catch (error) {
      console.error('Error checking review eligibility:', error);
      return {
        eligible: false,
        reason: 'Error checking eligibility'
      };
    }
  }

  async canUserReview(userId: string, serviceId: string, helperId: string): Promise<boolean> {
    const eligibility = await this.checkReviewEligibility({ userId, serviceId, helperId });
    return eligibility.eligible;
  }

  async getReviewStats(data: GetReviewStatsDTO): Promise<ReviewStatsResult> {
    try {
      let query: any = {};

      if (data.serviceId) query.serviceId = new Types.ObjectId(data.serviceId);
      if (data.helperId) query.helperId = new Types.ObjectId(data.helperId);

      const [totalReviews, averageRating, ratingDistribution] = await Promise.all([
        Review.countDocuments(query),
        Review.aggregate([
          { $match: query },
          { $group: { _id: null, avgRating: { $avg: '$rating' } } }
        ]),
        Review.aggregate([
          { $match: query },
          { $group: { _id: '$rating', count: { $sum: 1 } } },
          { $sort: { _id: 1 } }
        ])
      ]);

      const avgRating = averageRating.length > 0 ? Math.round(averageRating[0].avgRating * 10) / 10 : 0;

      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      ratingDistribution.forEach(item => {
        distribution[item._id as keyof typeof distribution] = item.count;
      });

      return {
        success: true,
        stats: {
          totalReviews,
          averageRating: avgRating,
          ratingDistribution: distribution
        }
      };
    } catch (error) {
      console.error('Error getting review stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get review stats'
      };
    }
  }

  formatReviewForResponse(review: any): any {
    if (!review) return null;

    return {
      _id: review._id,
      userId: review.userId,
      serviceId: review.serviceId,
      helperId: review.helperId,
      rating: review.rating,
      review: review.review,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt
    };
  }

  async hasUserReviewed(userId: string, serviceId: string, helperId: string): Promise<boolean> {
    try {
      const review = await Review.findOne({
        userId: new Types.ObjectId(userId),
        serviceId: new Types.ObjectId(serviceId),
        helperId: new Types.ObjectId(helperId)
      });

      return !!review;
    } catch (error) {
      console.error('Error checking if user has reviewed:', error);
      return false;
    }
  }
} 