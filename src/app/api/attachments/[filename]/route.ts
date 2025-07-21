import { NextResponse } from 'next/server';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { AuthService } from '@/lib/services/AuthService';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/db';

interface Attachment {
  name: string;
  data: Buffer;
  type: string;
  size: number;
  uploadedAt: Date;
}

export async function GET(
  request: Request,
  { params }: { params: { filename: string } }
) {
  try {
    await dbConnect();
    console.log('Database connected');
    
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    
    if (!token) {
      console.log('No token found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const authService = new AuthService();
    const decoded = await authService.verifyToken(token) as { userId: string };
    if (!decoded) {
      console.log('Invalid token');
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    console.log('Token verified for user:', decoded.userId);

    const userRepository = new UserRepository();
    const user = await userRepository.findUserById(decoded.userId);

    if (!user) {
      console.log('User not found:', decoded.userId);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const filename = decodeURIComponent(await Promise.resolve(params.filename));
    console.log('Looking for attachment:', filename);
    console.log('User attachments count:', user.attachments?.length || 0);
    const attachment = user.attachments?.find((a: Attachment) => a.name === filename);
    if (!attachment) {
      console.log('Attachment not found:', filename);
      return NextResponse.json({ error: 'Attachment not found' }, { status: 404 });
    }

    if (!attachment.data) {
      console.error('Attachment data is missing:', {
        name: attachment.name,
        type: attachment.type,
        size: attachment.size,
        hasData: !!attachment.data
      });
      return NextResponse.json({ error: 'Attachment data is missing' }, { status: 500 });
    }

    console.log('Found attachment:', {
      name: attachment.name,
      type: attachment.type,
      size: attachment.size,
      bufferLength: attachment.data.length,
      isBuffer: Buffer.isBuffer(attachment.data)
    });
    const headers = new Headers();
    headers.set('Content-Type', attachment.type);
    headers.set('Content-Disposition', `inline; filename="${encodeURIComponent(attachment.name)}"`);
    headers.set('Content-Length', attachment.data.length.toString());
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');

    console.log('Response headers set:', {
      contentType: attachment.type,
      contentLength: attachment.data.length,
      contentDisposition: `inline; filename="${encodeURIComponent(attachment.name)}"`
    });
    const response = new NextResponse(attachment.data, {
      status: 200,
      headers
    });

    console.log('Response created successfully');
    return response;
  } catch (error) {
    console.error('Error serving attachment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 