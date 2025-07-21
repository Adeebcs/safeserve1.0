import { NextRequest, NextResponse } from 'next/server';
import { generateToken04 } from '@/lib/utils/zegoServerAssistant';

const appID = 1509824251;
const serverSecret = 'd9fcbb82350e98667c17e92e1e9cc5f4'; // Back to original Server Secret

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userID = searchParams.get('userID');
    const roomID = searchParams.get('roomID');
    const userName = searchParams.get('userName') || userID;

    // Debug logging
    console.log('ZegoCloud token request:', {
      userID,
      roomID,
      userName,
      appID,
      serverSecretLength: serverSecret.length,
      serverSecretType: 'Server Secret' // Back to Server Secret
    });

    // Validate required parameters
    if (!userID || !roomID) {
      return NextResponse.json(
        { error: 'Missing required parameters: userID and roomID' },
        { status: 400 }
      );
    }

    const payload = {
      room_id: roomID,
      privilege: {
        1: 1, // loginRoom
        2: 1, // publishStream
      },
      stream_id_list: null,
    };

    // Generate token valid for 1 hour (3600 seconds)
    const token = generateToken04(
      appID,
      userID,
      serverSecret,
      3600,
      payload
    );

    return NextResponse.json({ 
      token,
      appID,
      userID,
      roomID,
      userName 
    });

  } catch (error) {
    console.error('Error generating Zego token:', error);
    return NextResponse.json(
      { error: 'Failed to generate token' },
      { status: 500 }
    );
  }
} 