import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { HelperService } from '@/lib/services/HelperService';
import { cookies } from 'next/headers';
import cache from '@/lib/utils/cache';

const authService = new AuthService();
const helperService = new HelperService();

export async function GET(request: NextRequest) {
  try {
    console.log('Helper Profile API - Starting GET request');
    
    // Get the token from the cookie
    const token = request.cookies.get('token')?.value;
    console.log('Helper Profile API - Token found:', !!token);
    
    if (!token) {
      console.log('Helper Profile API - No token provided');
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const user = await authService.getUserFromToken(token);
    console.log('Helper Profile API - User from token:', {
      found: !!user,
      id: user?._id,
      role: user?.role,
      email: user?.email
    });

    if (!user) {
      console.log('Helper Profile API - Invalid token');
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    if (user.role !== 'helper') {
      console.log('Helper Profile API - User is not a helper:', user.role);
      return NextResponse.json(
        { success: false, error: 'Unauthorized access' },
        { status: 403 }
      );
    }

    // Check cache first
    const cacheKey = `helper-profile-${user._id}`;
    const cachedProfile = cache.get(cacheKey);
    
    if (cachedProfile) {
      console.log('Helper Profile API - Returning cached profile');
      return NextResponse.json({ 
        success: true, 
        user: cachedProfile,
        fromCache: true 
      });
    }

    console.log('Helper Profile API - Calling helperService.getHelperProfile');
    const result = await helperService.getHelperProfile({ helperId: user._id.toString() });
    console.log('Helper Profile API - HelperService result:', {
      success: result.success,
      hasProfile: !!result.profile,
      profileRole: result.profile?.role
    });

    if (!result.success) {
      console.log('Helper Profile API - HelperService failed:', result.error);
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to get helper profile' },
        { status: 500 }
      );
    }

    // Cache profile data for 5 minutes
    cache.set(cacheKey, result.profile, 5 * 60 * 1000);

    const response = {
      success: true,
      user: result.profile
    };
    
    console.log('Helper Profile API - Returning response:', {
      success: response.success,
      hasUser: !!response.user,
      userRole: response.user?.role
    });

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Helper Profile API - Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get helper profile' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    
    if (!token || typeof token !== 'string') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const user = await authService.getUserFromToken(token);
    
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    if (user.role !== 'helper') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    console.log('Received update data:', body);

    const result = await helperService.updateHelperProfile({
      helperId: user._id.toString(),
      profileData: {
        name: body.name,
        dob: body.dob ? new Date(body.dob) : undefined,
        gender: body.gender,
        languages: Array.isArray(body.languages) ? body.languages : (body.languages ? [body.languages] : []),
        experience: body.experience,
        achievements: Array.isArray(body.achievements) ? body.achievements : (body.achievements ? [body.achievements] : []),
        address: body.address ? {
          houseFlatName: body.address.houseFlatName,
          locality: body.address.locality,
          city: body.address.city,
          state: body.address.state,
          pincode: body.address.pincode
        } : undefined,
        phoneNumber: body.phoneNumber,
        avatar: body.avatar,
        services: Array.isArray(body.services) ? body.services : [],
        attachments: body.attachments || []
      }
    });

    if (!result.success) {
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Failed to update profile' 
      }, { status: 400 });
    }

    // Clear related caches
    cache.delete(`helper-profile-${user._id}`);
    cache.delete(`helper-dashboard-${user._id}`);
    cache.delete('user-data');

    console.log('Profile updated successfully:', result.profile);

    return NextResponse.json({ success: true, user: result.profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
} 