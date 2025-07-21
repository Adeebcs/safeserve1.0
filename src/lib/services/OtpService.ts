import nodemailer from 'nodemailer';
import { VerificationCode } from '@/lib/models/VerificationCode';
import { User } from '@/lib/models/User';
import { Types } from 'mongoose';
import dbConnect from '@/lib/db';

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'figmaacc50@gmail.com',
    pass: process.env.EMAIL_PASS || 'mthq poob hxtc ujdd',
  },
});

// DTOs
export interface SendOtpDTO {
  email: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
  purpose?: string;
  userId?: string;
}

export interface VerifyOtpDTO {
  email: string;
  code: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
}

export interface ResendOtpDTO {
  email: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
}

export interface ValidateOtpRequestDTO {
  email: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
}

export interface GetOtpStatsDTO {
  email: string;
  type?: 'email_verification' | 'password_reset' | 'phone_verification';
  startDate?: Date;
  endDate?: Date;
}

export interface CleanupExpiredOtpsDTO {
  type?: 'email_verification' | 'password_reset' | 'phone_verification';
  olderThan?: Date;
}

export interface RateLimitCheckDTO {
  email: string;
  type: 'email_verification' | 'password_reset' | 'phone_verification';
  maxAttempts?: number;
  timeWindow?: number; // in minutes
}

// Result types
export interface OtpResult {
  success: boolean;
  otp?: any;
  error?: string;
}

export interface OtpVerificationResult {
  success: boolean;
  verified: boolean;
  email?: string;
  userId?: string;
  error?: string;
}

export interface OtpStatsResult {
  success: boolean;
  stats?: any;
  error?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remainingAttempts?: number;
  resetTime?: Date;
  error?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Service interface
export interface IOtpService {
  // OTP Generation and Sending
  sendOtp(data: SendOtpDTO): Promise<OtpResult>;
  resendOtp(data: ResendOtpDTO): Promise<OtpResult>;
  generateOtp(): string;
  sendEmailOtp(email: string, code: string, type: string): Promise<EmailResult>;

  // OTP Verification
  verifyOtp(data: VerifyOtpDTO): Promise<OtpVerificationResult>;
  validateOtp(email: string, code: string, type: string): Promise<boolean>;
  markOtpAsUsed(email: string, code: string, type: string): Promise<boolean>;

  // OTP Management
  cleanupExpiredOtps(data?: CleanupExpiredOtpsDTO): Promise<number>;
  deleteOtp(email: string, type: string): Promise<boolean>;
  getOtpStats(data: GetOtpStatsDTO): Promise<OtpStatsResult>;

  // Rate Limiting
  checkRateLimit(data: RateLimitCheckDTO): Promise<RateLimitResult>;
  isRateLimited(email: string, type: string): Promise<boolean>;

  // Validation and Utilities
  validateOtpRequest(data: ValidateOtpRequestDTO): Promise<boolean>;
  getEmailTemplate(type: string, code: string): { subject: string; html: string };
  formatOtpCode(code: string): string;
  isOtpExpired(createdAt: Date, expiryMinutes?: number): boolean;
  getOtpExpiryTime(createdAt: Date, expiryMinutes?: number): Date;
}

// Service implementation
export class OtpService implements IOtpService {
  private readonly DEFAULT_EXPIRY_MINUTES = 10;
  private readonly DEFAULT_RATE_LIMIT_ATTEMPTS = 5;
  private readonly DEFAULT_RATE_LIMIT_WINDOW = 15; // minutes

  // OTP Generation and Sending
  async sendOtp(data: SendOtpDTO): Promise<OtpResult> {
    try {
      // Generate OTP
      const code = this.generateOtp();
      console.log('Generated OTP code:', code);

      // Ensure database connection
      await dbConnect();

      // Delete existing OTPs for this email and type
      await this.deleteOtp(data.email, data.type);

      // Save new OTP
      const otpData = {
        email: data.email,
        code,
        type: data.type,
        purpose: data.purpose,
        userId: data.userId ? new Types.ObjectId(data.userId) : undefined,
        createdAt: new Date()
      };
      
      console.log('Attempting to save OTP with data:', otpData);
      
      const otp = await VerificationCode.create(otpData);

      console.log('Saved OTP to database:', {
        email: otp.email,
        code: otp.code,
        type: otp.type,
        createdAt: otp.createdAt
      });

      // Send email
      const emailResult = await this.sendEmailOtp(data.email, code, data.type);
      
      if (!emailResult.success) {
        // Clean up OTP if email failed
        await this.deleteOtp(data.email, data.type);
        return {
          success: false,
          error: 'Failed to send OTP email'
        };
      }

      return {
        success: true,
        otp: {
          email: otp.email,
          type: otp.type,
          expiresAt: this.getOtpExpiryTime(otp.createdAt),
          purpose: otp.purpose
        }
      };
    } catch (error) {
      console.error('Error sending OTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send OTP'
      };
    }
  }

  async resendOtp(data: ResendOtpDTO): Promise<OtpResult> {
    try {
      // Check if user exists for email verification
      if (data.type === 'email_verification') {
        const existingUser = await User.findOne({ email: data.email });
        if (existingUser) {
          return {
            success: false,
            error: 'Email already registered'
          };
        }
      }

      // Check if user exists for password reset
      if (data.type === 'password_reset') {
        const existingUser = await User.findOne({ email: data.email });
        if (!existingUser) {
          return {
            success: false,
            error: 'No account found with this email'
          };
        }
      }

      return this.sendOtp(data);
    } catch (error) {
      console.error('Error resending OTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to resend OTP'
      };
    }
  }

  generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendEmailOtp(email: string, code: string, type: string): Promise<EmailResult> {
    try {
      const { subject, html } = this.getEmailTemplate(type, code);

      const mailOptions = {
        from: process.env.EMAIL_USER || 'figmaacc50@gmail.com',
        to: email,
        subject,
        html
      };

      const result = await transporter.sendMail(mailOptions);
      
      return {
        success: true,
        messageId: result.messageId
      };
    } catch (error) {
      console.error('Error sending email OTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email'
      };
    }
  }

  // OTP Verification
  async verifyOtp(data: VerifyOtpDTO): Promise<OtpVerificationResult> {
    try {
      console.log('Verifying OTP:', { email: data.email, code: data.code, type: data.type });
      
      const isValid = await this.validateOtp(data.email, data.code, data.type);
      console.log('OTP validation result:', isValid);
      
      if (!isValid) {
        return {
          success: true,
          verified: false,
          error: 'Invalid or expired OTP'
        };
      }

      // Get OTP details before marking as used
      const otp = await VerificationCode.findOne({
        email: data.email,
        code: data.code,
        type: data.type
      });
      console.log('Found OTP:', otp ? 'Yes' : 'No');

      // Mark OTP as used
      await this.markOtpAsUsed(data.email, data.code, data.type);

      return {
        success: true,
        verified: true,
        email: data.email,
        userId: otp?.userId?.toString()
      };
    } catch (error) {
      console.error('Error verifying OTP:', error);
      return {
        success: false,
        verified: false,
        error: error instanceof Error ? error.message : 'Failed to verify OTP'
      };
    }
  }

  async validateOtp(email: string, code: string, type: string): Promise<boolean> {
    try {
      // Ensure database connection
      await dbConnect();
      
      console.log('Validating OTP with params:', { email, code, type });
      
      const cutoffTime = new Date(Date.now() - this.DEFAULT_EXPIRY_MINUTES * 60 * 1000);
      console.log('Cutoff time for OTP validation:', cutoffTime);
      
      // Debug: Check all OTPs for this email
      const allOtps = await VerificationCode.find({ email });
      console.log('All OTPs for this email:', allOtps.map(otp => ({
        code: otp.code,
        type: otp.type,
        createdAt: otp.createdAt
      })));
      
      const otp = await VerificationCode.findOne({
        email,
        code,
        type,
        createdAt: { $gte: cutoffTime }
      });

      console.log('Found OTP in database:', otp ? 'Yes' : 'No');
      if (otp) {
        console.log('OTP details:', {
          email: otp.email,
          code: otp.code,
          type: otp.type,
          createdAt: otp.createdAt
        });
      }

      return !!otp;
    } catch (error) {
      console.error('Error validating OTP:', error);
      return false;
    }
  }

  async markOtpAsUsed(email: string, code: string, type: string): Promise<boolean> {
    try {
      await VerificationCode.deleteOne({ email, code, type });
      return true;
    } catch (error) {
      console.error('Error marking OTP as used:', error);
      return false;
    }
  }

  // OTP Management
  async cleanupExpiredOtps(data?: CleanupExpiredOtpsDTO): Promise<number> {
    try {
      const cutoffTime = data?.olderThan || new Date(Date.now() - this.DEFAULT_EXPIRY_MINUTES * 60 * 1000);
      
      let query: any = { createdAt: { $lt: cutoffTime } };
      
      if (data?.type) {
        query.type = data.type;
      }

      const result = await VerificationCode.deleteMany(query);
      return result.deletedCount || 0;
    } catch (error) {
      console.error('Error cleaning up expired OTPs:', error);
      return 0;
    }
  }

  async deleteOtp(email: string, type: string): Promise<boolean> {
    try {
      await VerificationCode.deleteMany({ email, type });
      return true;
    } catch (error) {
      console.error('Error deleting OTP:', error);
      return false;
    }
  }

  async getOtpStats(data: GetOtpStatsDTO): Promise<OtpStatsResult> {
    try {
      let query: any = { email: data.email };

      if (data.type) {
        query.type = data.type;
      }

      if (data.startDate || data.endDate) {
        query.createdAt = {};
        if (data.startDate) query.createdAt.$gte = data.startDate;
        if (data.endDate) query.createdAt.$lte = data.endDate;
      }

      const [totalOtps, recentOtps, typeStats] = await Promise.all([
        VerificationCode.countDocuments(query),
        VerificationCode.countDocuments({
          ...query,
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
        }),
        VerificationCode.aggregate([
          { $match: query },
          { $group: { _id: '$type', count: { $sum: 1 } } }
        ])
      ]);

      return {
        success: true,
        stats: {
          totalOtps,
          recentOtps,
          typeStats: typeStats.reduce((acc: any, stat: any) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {})
        }
      };
    } catch (error) {
      console.error('Error getting OTP stats:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get OTP stats'
      };
    }
  }

  // Rate Limiting
  async checkRateLimit(data: RateLimitCheckDTO): Promise<RateLimitResult> {
    try {
      const maxAttempts = data.maxAttempts || this.DEFAULT_RATE_LIMIT_ATTEMPTS;
      const timeWindow = data.timeWindow || this.DEFAULT_RATE_LIMIT_WINDOW;
      const cutoffTime = new Date(Date.now() - timeWindow * 60 * 1000);

      const recentOtps = await VerificationCode.countDocuments({
        email: data.email,
        type: data.type,
        createdAt: { $gte: cutoffTime }
      });

      const allowed = recentOtps < maxAttempts;
      const remainingAttempts = Math.max(0, maxAttempts - recentOtps);
      const resetTime = new Date(Date.now() + timeWindow * 60 * 1000);

      return {
        allowed,
        remainingAttempts,
        resetTime
      };
    } catch (error) {
      console.error('Error checking rate limit:', error);
      return {
        allowed: false,
        error: error instanceof Error ? error.message : 'Failed to check rate limit'
      };
    }
  }

  async isRateLimited(email: string, type: string): Promise<boolean> {
    const rateLimitCheck = await this.checkRateLimit({
      email,
      type: type as 'email_verification' | 'password_reset' | 'phone_verification',
      maxAttempts: this.DEFAULT_RATE_LIMIT_ATTEMPTS,
      timeWindow: this.DEFAULT_RATE_LIMIT_WINDOW
    });

    return !rateLimitCheck.allowed;
  }

  // Validation and Utilities
  async validateOtpRequest(data: ValidateOtpRequestDTO): Promise<boolean> {
    try {
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        return false;
      }

      // Check if user exists for password reset
      if (data.type === 'password_reset') {
        const user = await User.findOne({ email: data.email });
        if (!user) {
          return false;
        }
      }

      // Check if user doesn't exist for email verification
      if (data.type === 'email_verification') {
        const user = await User.findOne({ email: data.email });
        if (user) {
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error validating OTP request:', error);
      return false;
    }
  }

  getEmailTemplate(type: string, code: string): { subject: string; html: string } {
    const formattedCode = this.formatOtpCode(code);

    switch (type) {
      case 'password_reset':
        return {
          subject: 'Password Reset Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Password Reset Request</h2>
              <p>You have requested to reset your password. Please use the following verification code:</p>
              <div style="background-color: #f4f4f4; padding: 10px; text-align: center; font-size: 24px; letter-spacing: 5px; margin: 20px 0;">
                <strong>${formattedCode}</strong>
              </div>
              <p>This code will expire in ${this.DEFAULT_EXPIRY_MINUTES} minutes.</p>
              <p>If you didn't request this password reset, please ignore this email.</p>
            </div>
          `
        };

      case 'email_verification':
        return {
          subject: 'Email Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Verify Your Email</h2>
              <p>Thank you for signing up! Please use the following verification code to complete your registration:</p>
              <div style="background-color: #f4f4f4; padding: 10px; text-align: center; font-size: 24px; letter-spacing: 5px; margin: 20px 0;">
                <strong>${formattedCode}</strong>
              </div>
              <p>This code will expire in ${this.DEFAULT_EXPIRY_MINUTES} minutes.</p>
              <p>If you didn't create an account, please ignore this email.</p>
            </div>
          `
        };

      case 'phone_verification':
        return {
          subject: 'Phone Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Phone Verification</h2>
              <p>Please use the following verification code to verify your phone number:</p>
              <div style="background-color: #f4f4f4; padding: 10px; text-align: center; font-size: 24px; letter-spacing: 5px; margin: 20px 0;">
                <strong>${formattedCode}</strong>
              </div>
              <p>This code will expire in ${this.DEFAULT_EXPIRY_MINUTES} minutes.</p>
            </div>
          `
        };

      default:
        return {
          subject: 'Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Verification Code</h2>
              <p>Please use the following verification code:</p>
              <div style="background-color: #f4f4f4; padding: 10px; text-align: center; font-size: 24px; letter-spacing: 5px; margin: 20px 0;">
                <strong>${formattedCode}</strong>
              </div>
              <p>This code will expire in ${this.DEFAULT_EXPIRY_MINUTES} minutes.</p>
            </div>
          `
        };
    }
  }

  formatOtpCode(code: string): string {
    return code; // Return the original code without formatting
  }

  isOtpExpired(createdAt: Date, expiryMinutes?: number): boolean {
    const expiry = expiryMinutes || this.DEFAULT_EXPIRY_MINUTES;
    const expiryTime = new Date(createdAt.getTime() + expiry * 60 * 1000);
    return new Date() > expiryTime;
  }

  getOtpExpiryTime(createdAt: Date, expiryMinutes?: number): Date {
    const expiry = expiryMinutes || this.DEFAULT_EXPIRY_MINUTES;
    return new Date(createdAt.getTime() + expiry * 60 * 1000);
  }
} 