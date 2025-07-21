import crypto from 'crypto';

interface TokenPayload {
  room_id: string;
  privilege: {
    1: number; // loginRoom
    2: number; // publishStream
  };
  stream_id_list: string[] | null;
}

export function generateToken04(
  appID: number,
  userID: string,
  serverSecret: string,
  effectiveTimeInSeconds: number,
  payload: TokenPayload
): string {
  const time = Math.floor(Date.now() / 1000);
  const nonce = Math.floor(Math.random() * 2147483647);
  
  const message = Buffer.concat([
    Buffer.from([0, 0, 0, 0]), // version
    Buffer.from([0, 0, 0, 0]), // reserved
    Buffer.from(appID.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(userID),
    Buffer.from([0, 0, 0, 0]), // reserved
    Buffer.from(time.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(nonce.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(effectiveTimeInSeconds.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(JSON.stringify(payload))
  ]);

  const hash = crypto.createHmac('sha256', serverSecret);
  hash.update(message);
  const signature = hash.digest('hex');

  const token = Buffer.concat([
    Buffer.from([0, 0, 0, 0]), // version
    Buffer.from([0, 0, 0, 0]), // reserved
    Buffer.from(appID.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(userID),
    Buffer.from([0, 0, 0, 0]), // reserved
    Buffer.from(time.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(nonce.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(effectiveTimeInSeconds.toString(16).padStart(16, '0'), 'hex'),
    Buffer.from(JSON.stringify(payload)),
    Buffer.from(signature, 'hex')
  ]);

  return token.toString('base64');
} 