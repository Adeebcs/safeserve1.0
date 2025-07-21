import { NextResponse } from 'next/server';
import { UploadService } from '@/lib/services/UploadService';
import { AuthService } from '@/lib/services/AuthService';
import { cookies } from 'next/headers';

const uploadService = new UploadService();
const authService = new AuthService();

export async function POST(request: Request) {
  try {
    // Debug: Log headers
    console.log('Upload API - Request headers:', Object.fromEntries(request.headers.entries()));
    console.log('Upload API - Content-Type:', request.headers.get('content-type'));

    // Get user from token
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await authService.getUserFromToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (type !== 'avatar') {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }

    const result = await uploadService.uploadFile({
      userId: user._id.toString(),
      file,
      type: 'avatar'
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Upload failed' }, { status: 500 });
    }

    return NextResponse.json(result.file);
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
} 