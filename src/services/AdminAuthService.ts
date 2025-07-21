import { AdminRepository } from '@/repositories/AdminRepository';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import connectToDatabase from '@/lib/db';
import Admin from '@/models/Admin';

export class AdminAuthService {
  private adminRepository: AdminRepository;
  private readonly JWT_SECRET: string;

  constructor() {
    this.adminRepository = new AdminRepository();
    this.JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
    
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
      console.warn('Warning: Using default JWT secret in production. Please set JWT_SECRET environment variable.');
    }
  }

  async signup(name: string, email: string, password: string) {
    console.log('Attempting admin signup for:', email);
    
    const existingAdmin = await this.adminRepository.findByEmail(email);
    if (existingAdmin) {
      console.log('Admin already exists:', email);
      throw new Error('Admin with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await this.adminRepository.createAdmin({
      name,
      email,
      password: hashedPassword,
    });

    console.log('Admin created successfully:', email);

    const accessToken = jwt.sign(
      { adminId: admin._id, role: 'admin' },
      this.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { adminId: admin._id, type: 'refresh' },
      this.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return { admin, accessToken, refreshToken };
  }

  async signin(email: string, password: string, userAgent: string = 'unknown') {
    console.log('Attempting admin signin for:', email);
    
    const admin = await this.adminRepository.findByEmail(email);
    if (!admin) {
      console.log('Admin not found:', email);
      throw new Error('Admin not found');
    }

    const isValidPassword = await bcrypt.compare(password, admin.password);
    if (!isValidPassword) {
      console.log('Invalid password for admin:', email);
      throw new Error('Invalid password');
    }

    console.log('Admin signin successful:', email);

    const accessToken = jwt.sign(
      { adminId: admin._id, role: 'admin' },
      this.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { adminId: admin._id, type: 'refresh' },
      this.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Store refresh token in database
    await this.adminRepository.updateAdmin(admin._id.toString(), {
      $push: {
        refreshTokens: {
          token: refreshToken,
          userAgent,
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
          isValid: true
        }
      }
    });

    console.log('Admin login successful, refresh token stored');
    return { admin, accessToken, refreshToken };
  }

  async refreshTokens(refreshToken: string, userAgent: string = 'unknown') {
    try {
      console.log('Attempting to refresh admin tokens');
      
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.JWT_SECRET) as { adminId: string; type: string };
      
      if (!decoded || !decoded.adminId || decoded.type !== 'refresh') {
        console.log('Invalid refresh token payload');
        throw new Error('Invalid refresh token');
      }

      // Get admin from database
      const admin = await this.adminRepository.findById(decoded.adminId);
      if (!admin) {
        console.log('Admin not found for refresh token');
        throw new Error('Admin not found');
      }

      console.log('Found admin refresh tokens:', admin.refreshTokens);

      // Find and validate stored refresh token
      const storedToken = admin.refreshTokens.find(
        (token: { token: string; userAgent: string; isValid: boolean; expiresAt: Date }) => {
          const tokenMatch = token.token === refreshToken;
          const userAgentMatch = token.userAgent === userAgent;
          const isValid = token.isValid;
          const notExpired = token.expiresAt > new Date();

          console.log('Admin token comparison:', {
            tokenMatch,
            userAgentMatch,
            isValid,
            notExpired,
            storedToken: token.token,
            receivedToken: refreshToken,
            storedUserAgent: token.userAgent,
            receivedUserAgent: userAgent,
            expiresAt: token.expiresAt,
            currentTime: new Date()
          });

          return tokenMatch && userAgentMatch && isValid && notExpired;
        }
      );

      if (!storedToken) {
        console.log('Invalid or expired stored admin refresh token');
        throw new Error('Invalid or expired refresh token');
      }

      // Generate new access token
      const newAccessToken = jwt.sign(
        { adminId: admin._id, role: 'admin' },
        this.JWT_SECRET,
        { expiresIn: '15m' }
      );

      // Generate new refresh token
      const newRefreshToken = jwt.sign(
        { adminId: admin._id, type: 'refresh' },
        this.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Update refresh tokens in database - remove old token first, then add new one
      await this.adminRepository.updateAdmin(admin._id.toString(), {
        $pull: { refreshTokens: { token: refreshToken } }
      });

      await this.adminRepository.updateAdmin(admin._id.toString(), {
        $push: {
          refreshTokens: {
            token: newRefreshToken,
            userAgent,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            isValid: true
          }
        }
      });

      console.log('Admin tokens refreshed successfully for:', admin._id);
      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      console.error('Error refreshing admin tokens:', error);
      throw error;
    }
  }

  async getAdminById(id: string) {
    console.log('Fetching admin by ID:', id);
    const admin = await this.adminRepository.findById(id);
    if (!admin) {
      console.log('Admin not found by ID:', id);
      throw new Error('Admin not found');
    }
    return admin;
  }

  async verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as { adminId: string; role?: string };
      return decoded;
    } catch (error) {
      console.error('Admin token verification failed:', error);
      return null;
    }
  }

  async logout(adminId: string, refreshToken: string) {
    try {
      await this.adminRepository.updateAdmin(adminId, {
        $pull: { refreshTokens: { token: refreshToken } }
      });
      console.log('Admin logout successful, refresh token removed');
    } catch (error) {
      console.error('Error during admin logout:', error);
      throw new Error('Failed to logout');
    }
  }

  async cleanupExpiredTokens(adminId: string): Promise<void> {
    try {
      await this.adminRepository.updateAdmin(adminId, {
        $pull: {
          refreshTokens: {
            $or: [
              { expiresAt: { $lt: new Date() } },
              { isValid: false }
            ]
          }
        }
      });
      console.log('Cleaned up expired tokens for admin:', adminId);
    } catch (error) {
      console.error('Error cleaning up expired tokens:', error);
    }
  }

  async invalidateToken(adminId: string, token: string): Promise<void> {
    await connectToDatabase();
    
    // Add the token to a blacklist or invalidate it in the database
    await Admin.findByIdAndUpdate(adminId, {
      $push: { invalidatedTokens: token }
    });
  }
} 