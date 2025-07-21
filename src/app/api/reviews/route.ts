import { NextRequest, NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { AuthService } from '@/lib/services/AuthService';
import { ReviewService } from '@/lib/services/ReviewService';

const authService = container.get<AuthService>('AuthService');
const reviewService = container.get<ReviewService>('ReviewService');

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await authService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const reviewData = await request.json();

    const result = await reviewService.createReview({
      userId: user._id.toString(),
      serviceId: reviewData.serviceId,
      helperId: reviewData.helperId,
      rating: reviewData.rating,
      review: reviewData.review
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create review' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, review: result.review });
  } catch (error: any) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get('serviceId');
    const helperId = searchParams.get('helperId');
    const userId = searchParams.get('userId');

    let result;

    if (serviceId) {
      result = await reviewService.getReviewsByService(serviceId);
    } else if (helperId) {
      result = await reviewService.getReviewsByHelper(helperId);
    } else if (userId) {
      result = await reviewService.getReviewsByUser(userId);
    } else {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, reviews: result.reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
} 