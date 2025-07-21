import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AuthService } from '@/lib/services/AuthService';
import { UserRepository } from '@/lib/repositories/UserRepository';
import dbConnect from '@/lib/db';

interface Attachment {
  name: string;
  data: Buffer;
  type: string;
  size: number;
  uploadedAt: Date;
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const authService = new AuthService();
    const decoded = await authService.verifyToken(token) as { userId: string };
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    console.log('Received file:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

  
    let buffer;
    try {
      buffer = Buffer.from(await file.arrayBuffer());
      console.log('File converted to buffer, size:', buffer.length);
    } catch (bufferError) {
      console.error('Error converting file to buffer:', bufferError);
      return NextResponse.json({ error: 'Failed to process file' }, { status: 500 });
    }
    
    const attachment = {
      name: file.name,
      data: buffer,
      type: file.type || 'application/octet-stream',
      size: file.size,
      uploadedAt: new Date()
    };

    console.log('Created attachment object:', {
      name: attachment.name,
      type: attachment.type,
      size: attachment.size,
      hasData: !!attachment.data,
      dataLength: attachment.data.length
    });

    const userRepository = new UserRepository();
    const user = await userRepository.findUserById(decoded.userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (!user.attachments) {
      user.attachments = [];
    }
    if (!attachment.data || !Buffer.isBuffer(attachment.data)) {
      console.error('Invalid attachment data:', attachment.data);
      return NextResponse.json({ error: 'Invalid attachment data' }, { status: 400 });
    }
    user.attachments.push(attachment);
    
    try {
      await user.save();
      console.log('Attachment saved successfully');
    } catch (saveError: any) {
      console.error('Error saving user:', {
        error: saveError.message,
        validationErrors: saveError.errors
      });
      return NextResponse.json({ 
        error: 'Failed to save attachment',
        details: saveError.message,
        validationErrors: saveError.errors
      }, { status: 500 });
    }

    return NextResponse.json({
      message: 'File uploaded successfully',
      attachment: {
        name: attachment.name,
        size: attachment.size,
        type: attachment.type,
        uploadedAt: attachment.uploadedAt
      }
    });
  } catch (error: any) {
    console.error('Error uploading file:', {
      error: error.message,
      stack: error.stack
    });
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message
    }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    await dbConnect();
    
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const authService = new AuthService();
    const decoded = await authService.verifyToken(token) as { userId: string };
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const userRepository = new UserRepository();
    const user = await userRepository.findUserById(decoded.userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const attachments = user.attachments?.map((attachment: Attachment) => ({
      name: attachment.name,
      size: attachment.size,
      type: attachment.type,
      uploadedAt: attachment.uploadedAt
    })) || [];

    return NextResponse.json({ attachments });
  } catch (error) {
    console.error('Error fetching attachments:', error);
    return NextResponse.json({ error: 'Failed to fetch attachments' }, { status: 500 });
  }
} 