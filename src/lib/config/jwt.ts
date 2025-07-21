import jwt, { SignOptions } from 'jsonwebtoken';

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
}

export const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const signToken = (payload: string | object | Buffer, expiresIn: SignOptions['expiresIn'] = '1h') => {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, JWT_SECRET, options);
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
}; 