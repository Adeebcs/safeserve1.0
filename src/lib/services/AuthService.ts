import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { IUserRepository } from '@/lib/repositories/interfaces';
import { User } from '@/lib/models/User';
import jwt from 'jsonwebtoken';

// Hardcoded secret key (in production, you should use a more secure key)
const JWT_SECRET = 'your-secret-key';
const secret = new TextEncoder().encode(JWT_SECRET);

export class AuthService {
  private userRepository: IUserRepository;
  private readonly JWT_SECRET: string;

  constructor(userRepository?: IUserRepository) {
    this.userRepository = userRepository || new UserRepository();
    this.JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
    
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
      console.warn('Warning: Using default JWT secret in production. Please set JWT_SECRET environment variable.');
    }
  }

  public async verifyToken(token: string) {
    try {
      if (!token) {
        console.error('No token provided');
        return null;
      }
      
      const { payload } = await jwtVerify(token, secret);
      console.log('Token verified successfully:', payload);
      return payload;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  private async signToken(payload: any, expiresIn: string = '1d') {
    try {
      const token = await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .sign(secret);
      console.log('Token signed successfully');
      return token;
    } catch (error) {
      console.error('Error signing token:', error);
      throw new Error('Failed to generate authentication token');
    }
  }

  async registerUser(userData: any) {
    console.log('Registering new user:', userData.email);
    console.log('User role:', userData.role);
    
    const existingUser = await this.userRepository.findUserByEmail(userData.email);
    
    if (existingUser) {
      console.log('User already exists:', userData.email);
      throw new Error('User already exists');
    }

    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }

    const defaultValues = {
      isBlocked: false,
      isDeleted: false,
      refreshTokens: [],
      ...(userData.role === 'helper' && { isVerified: false })
    };

    console.log('Setting default values:', defaultValues);

    const user = await this.userRepository.createUser({
      ...userData,
      ...defaultValues
    });
    
    console.log('Created user fields:', {
      email: user.email,
      role: user.role,
      isBlocked: user.isBlocked,
      isDeleted: user.isDeleted,
      ...(user.role === 'helper' && { isVerified: user.isVerified })
    });

    return user;
  }

  async loginUser(email: string, password: string, userAgent: string) {
    console.log('Attempting login for:', email);
    const user = await this.userRepository.findUserByEmail(email);
    
    if (!user) {
      console.log('User not found:', email);
      throw new Error('User not found');
    }

    if (user.password && !(await bcrypt.compare(password, user.password))) {
      console.log('Invalid password for:', email);
      throw new Error('Invalid password');
    }

    if (user.isBlocked) {
      console.log('Blocked user attempted login:', email);
      throw new Error('Account is blocked');
    }

    try {
      console.log('Generating user access token for:', user._id);
      const accessToken = await this.signToken(
        { userId: user._id.toString(), role: user.role },
        '20m'
      );
      console.log('User access token generated successfully');

      console.log('Generating user refresh token for:', user._id);
      const refreshToken = await this.signToken(
        { userId: user._id.toString(), type: 'refresh' },
        '7d'
      );
      console.log('User refresh token generated successfully');

      console.log('Updating user:', user._id);
      await this.userRepository.updateUser(user._id, {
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
      console.log('User updated successfully:', user._id);

    console.log('User login successful for:', email);
      return { user, accessToken, refreshToken };
    } catch (error) {
      console.error('Error generating user tokens:', error);
      throw new Error('Failed to complete login process');
    }
  }

  async refreshUserTokens(refreshToken: string, userAgent: string): Promise<{ accessToken: string; refreshToken: string } | null> {
    try {
      console.log('Starting token refresh for user...');
      
      // Find user by refresh token
      const user = await User.findOne({
        'refreshTokens.token': refreshToken
      });

      if (!user) {
        console.log('No user found with the provided refresh token');
        return null;
      }

      console.log(`Found user: ${user.email}`);

      // Find the specific refresh token
      const tokenIndex = user.refreshTokens.findIndex((rt: any) => rt.token === refreshToken);
      
      if (tokenIndex === -1) {
        console.log('Refresh token not found in user tokens');
        return null;
      }

      const storedToken = user.refreshTokens[tokenIndex];
      
      // Enhanced token validation with detailed logging
      const currentTime = new Date();
      const tokenExpiry = new Date(storedToken.expiresAt);
      const timeDifference = tokenExpiry.getTime() - currentTime.getTime();
      
      const tokenComparison = {
        tokenMatch: true, // We already found it
        userAgentMatch: storedToken.userAgent === userAgent,
        isValid: storedToken.isValid,
        notExpired: tokenExpiry > currentTime,
        storedTokenLength: storedToken.token.length,
        receivedTokenLength: refreshToken.length,
        storedUserAgent: storedToken.userAgent,
        receivedUserAgent: userAgent,
        expiresAt: storedToken.expiresAt,
        currentTime: currentTime.toISOString(),
        timeDifference: timeDifference
      };
      
      console.log('User token comparison:', tokenComparison);

      // Check if token is valid and not expired
      if (!storedToken.isValid || tokenExpiry <= currentTime) {
        console.log('Token is invalid or expired, removing it');
        // Remove the expired/invalid token
        await this.userRepository.updateUser(user._id, {
          $pull: { refreshTokens: { token: refreshToken } }
        });
        return null;
      }

      // Check user agent (with some flexibility)
      if (storedToken.userAgent !== userAgent) {
        console.log('User agent mismatch, but continuing...');
        // Continue anyway for better UX
      }

      // Generate new tokens
      const newAccessToken = await this.signToken(
        { userId: user._id.toString(), role: user.role },
        '20m'
      );

      const newRefreshToken = await this.signToken(
        { userId: user._id.toString(), type: 'refresh' },
        '7d'
      );

      console.log('Token signed successfully');

      // Clean up old tokens and add new one
      const now = new Date();
      
      // Remove expired tokens and keep only the 5 most recent valid tokens
      user.refreshTokens = user.refreshTokens
        .filter((rt: any) => rt.isValid && new Date(rt.expiresAt) > now)
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4); // Keep only 4 most recent tokens

      // Add the new refresh token
      await this.userRepository.updateUser(user._id, {
        $push: {
          refreshTokens: {
            token: newRefreshToken,
            userAgent: userAgent,
            createdAt: now,
            expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days
            isValid: true
          }
        }
      });

      console.log(`User tokens refreshed successfully for: ${user._id}`);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      console.error('Error refreshing user tokens:', error);
      return null;
    }
  }

  async logout(userId: string, refreshToken: string) {
    try {
      await this.userRepository.updateUser(userId, {
        $pull: { refreshTokens: { token: refreshToken } }
      });
    } catch (error) {
      console.error('Error during logout:', error);
      throw new Error('Failed to logout');
    }
  }

  async handleGoogleAuth(profile: any) {
    console.log('Handling Google auth for:', profile.email);
    let user = await this.userRepository.findUserByGoogleId(profile.googleId);

    if (!user) {
      user = await this.userRepository.findUserByEmail(profile.email);
      
      if (user) {
        // Update existing user with Google info
        user = await this.userRepository.updateUser(user._id, { 
          googleId: profile.googleId,
          avatar: profile.picture,
          provider: 'google'
        });
      } else {
        // Create new user with Google info
        user = await this.registerUser({
          email: profile.email,
          name: profile.name,
          googleId: profile.googleId,
          avatar: profile.picture,
          provider: 'google',
          role: profile.role || 'user'
        });
      }
    }

    const token = await this.signToken(
      { userId: user._id.toString(), role: user.role },
      '1d'
    );

    console.log('Google auth successful for:', profile.email);
    return { user, token };
  }

  async getUserFromToken(token: string) {
    try {
      const decoded = await this.verifyToken(token);
      if (!decoded || typeof decoded !== 'object' || !('userId' in decoded)) {
        console.log('Invalid token payload:', decoded);
        return null;
      }

      const payload = decoded as { userId: string };
      const user = await this.userRepository.findUserById(payload.userId);
      if (!user) {
        console.log('User not found for token payload:', payload);
        return null;
      }

      console.log('User found from token:', user.email);
      return user;
    } catch (error) {
      console.error('Error getting user from token:', error);
      return null;
    }
  }
} 