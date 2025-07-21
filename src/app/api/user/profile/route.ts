import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { UserService } from '@/lib/services/UserService';
import cache from '@/lib/utils/cache';

const authService = new AuthService();
const userService = new UserService();

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const user = await authService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    if (user.role !== 'user') {
      return NextResponse.json({ success: false, error: 'Unauthorized access' }, { status: 403 });
    }

    // Check cache first
    const cacheKey = `user-profile-${user._id}`;
    const cachedProfile = cache.get(cacheKey);
    
    if (cachedProfile) {
      return NextResponse.json({ 
        success: true, 
        user: cachedProfile,
        fromCache: true 
      });
    }

    const result = await userService.getProfile({ userId: user._id.toString() });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || 'Failed to fetch profile' }, { status: 500 });
    }

    // Cache profile data for 5 minutes
    cache.set(cacheKey, result.profile, 5 * 60 * 1000);

    return NextResponse.json({ success: true, user: result.profile });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const user = await authService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    console.log('Received update data:', body);

    const result = await userService.updateProfile({
      userId: user._id.toString(),
      profileData: {
        name: body.name,
        dob: body.dob ? new Date(body.dob) : undefined,
        gender: body.gender,
        languages: Array.isArray(body.languages) ? body.languages : (body.languages ? [body.languages] : []),
        address: body.address ? {
          houseFlatName: body.address.houseFlatName,
          locality: body.address.locality,
          city: body.address.city,
          state: body.address.state,
          pincode: body.address.pincode
        } : undefined,
        phoneNumber: body.phoneNumber,
        avatar: body.avatar,
        subscription: body.subscription,
        subscription_start: body.subscription_start,
        subscription_end: body.subscription_end
      }
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || 'Failed to update profile' }, { status: 400 });
    }

    // Clear related caches
    cache.delete(`user-profile-${user._id}`);
    cache.delete(`user-dashboard-${user._id}`);
    cache.delete('user-data');

    console.log('Profile updated successfully:', result.profile);

    return NextResponse.json({ success: true, user: result.profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
} 