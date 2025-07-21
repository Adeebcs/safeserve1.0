import { Review } from '../models/Review';
import { User } from '../models/User';
import { Service } from '../models/Services';
import dbConnect from '../db';
import { IReviewRepository } from './interfaces';

export class ReviewRepository implements IReviewRepository {
  async findAll() {
    await dbConnect();
    return Review.find({})
      .populate('userId', 'name')
      .populate('helperId', 'name')
      .populate('serviceId', 'name')
      .sort({ createdAt: -1 })
      .lean();
  }

  async findById(id: string) {
    await dbConnect();
    return Review.findById(id)
      .populate('userId', 'name')
      .populate('helperId', 'name')
      .populate('serviceId', 'name')
      .lean();
  }

  async create(reviewData: any) {
    await dbConnect();
    const review = new Review(reviewData);
    await review.save();

    // Update helper rating
    const helper = await User.findById(reviewData.helperId);
    if (helper) {
      const helperReviews = await Review.find({ helperId: reviewData.helperId });
      const totalRating = helperReviews.reduce((sum, r) => sum + r.rating, 0);
      helper.rating = totalRating / helperReviews.length;
      helper.totalRatings = helperReviews.length;
      await helper.save();
    }

    // Update service rating
    const service = await Service.findById(reviewData.serviceId);
    if (service) {
      const serviceReviews = await Review.find({ serviceId: reviewData.serviceId });
      const totalRating = serviceReviews.reduce((sum, r) => sum + r.rating, 0);
      service.rating = totalRating / serviceReviews.length;
      service.totalRatings = serviceReviews.length;
      await service.save();
    }

    return review;
  }

  async findByServiceId(serviceId: string) {
    await dbConnect();
    return Review.find({ serviceId })
      .populate('userId', 'name')
      .populate('helperId', 'name')
      .sort({ createdAt: -1 })
      .lean();
  }

  async findByHelperId(helperId: string) {
    await dbConnect();
    return Review.find({ helperId })
      .populate('userId', 'name')
      .populate('serviceId', 'name')
      .sort({ createdAt: -1 })
      .lean();
  }

  async findByUserId(userId: string) {
    await dbConnect();
    return Review.find({ userId })
      .populate('serviceId', 'name')
      .populate('helperId', 'name')
      .sort({ createdAt: -1 })
      .lean();
  }

  async update(id: string, updateData: any) {
    await dbConnect();
    const review = await Review.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (review) {
      // Update helper rating
      const helper = await User.findById(review.helperId);
      if (helper) {
        const helperReviews = await Review.find({ helperId: review.helperId });
        const totalRating = helperReviews.reduce((sum, r) => sum + r.rating, 0);
        helper.rating = totalRating / helperReviews.length;
        helper.totalRatings = helperReviews.length;
        await helper.save();
      }

      // Update service rating
      const service = await Service.findById(review.serviceId);
      if (service) {
        const serviceReviews = await Review.find({ serviceId: review.serviceId });
        const totalRating = serviceReviews.reduce((sum, r) => sum + r.rating, 0);
        service.rating = totalRating / serviceReviews.length;
        service.totalRatings = serviceReviews.length;
        await service.save();
      }
    }

    return review;
  }

  async delete(id: string) {
    await dbConnect();
    const review = await Review.findById(id);
    if (!review) return null;

    await review.deleteOne();

    // Update helper rating
    const helper = await User.findById(review.helperId);
    if (helper) {
      const helperReviews = await Review.find({ helperId: review.helperId });
      if (helperReviews.length > 0) {
        const totalRating = helperReviews.reduce((sum, r) => sum + r.rating, 0);
        helper.rating = totalRating / helperReviews.length;
        helper.totalRatings = helperReviews.length;
      } else {
        helper.rating = 0;
        helper.totalRatings = 0;
      }
      await helper.save();
    }

    // Update service rating
    const service = await Service.findById(review.serviceId);
    if (service) {
      const serviceReviews = await Review.find({ serviceId: review.serviceId });
      if (serviceReviews.length > 0) {
        const totalRating = serviceReviews.reduce((sum, r) => sum + r.rating, 0);
        service.rating = totalRating / serviceReviews.length;
        service.totalRatings = serviceReviews.length;
      } else {
        service.rating = 0;
        service.totalRatings = 0;
      }
      await service.save();
    }

    return review;
  }
} 