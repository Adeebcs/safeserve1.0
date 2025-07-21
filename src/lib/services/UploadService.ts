import { v2 as cloudinary } from 'cloudinary';
import { UserRepository } from '@/lib/repositories/UserRepository';
import { User } from '@/lib/models/User';
import { Types } from 'mongoose';

// Configure Cloudinary
cloudinary.config({
  cloud_name: 'dmbf4rq1q',
  api_key: '992411845694612',
  api_secret: 'tHYUXs8i2ZSF4X6nJb1eX9F_aRE',
});

// DTOs
export interface UploadFileDTO {
  userId: string;
  file: File;
  type: 'avatar' | 'attachment' | 'document' | 'image';
  folder?: string;
  allowedTypes?: string[];
  maxSize?: number;
}

export interface UploadToCloudinaryDTO {
  file: File;
  folder: string;
  resourceType?: 'image' | 'video' | 'raw';
  transformation?: any;
  publicId?: string;
}

export interface SaveAttachmentDTO {
  userId: string;
  file: File;
  description?: string;
  category?: string;
}

export interface GetAttachmentsDTO {
  userId: string;
  category?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface DeleteAttachmentDTO {
  userId: string;
  filename: string;
}

export interface GetAttachmentDTO {
  userId: string;
  filename: string;
}

export interface ValidateFileDTO {
  file: File;
  allowedTypes?: string[];
  maxSize?: number;
  minSize?: number;
}

export interface FileInfoDTO {
  filename: string;
  originalName: string;
  size: number;
  type: string;
  url?: string;
  uploadedAt: Date;
  description?: string;
  category?: string;
}

// Result types
export interface UploadResult {
  success: boolean;
  file?: any;
  url?: string;
  publicId?: string;
  error?: string;
}

export interface AttachmentsResult {
  success: boolean;
  attachments?: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
}

export interface AttachmentResult {
  success: boolean;
  attachment?: any;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

export interface FileInfoResult {
  success: boolean;
  fileInfo?: FileInfoDTO;
  error?: string;
}

export interface CloudinaryResult {
  success: boolean;
  url?: string;
  publicId?: string;
  secureUrl?: string;
  error?: string;
}

// Service interface
export interface IUploadService {
  // Cloudinary Uploads
  uploadToCloudinary(data: UploadToCloudinaryDTO): Promise<CloudinaryResult>;
  uploadAvatar(userId: string, file: File): Promise<UploadResult>;
  uploadImage(file: File, folder?: string): Promise<UploadResult>;
  deleteFromCloudinary(publicId: string): Promise<boolean>;

  // Attachment Management
  saveAttachment(data: SaveAttachmentDTO): Promise<AttachmentResult>;
  getAttachments(data: GetAttachmentsDTO): Promise<AttachmentsResult>;
  getAttachment(data: GetAttachmentDTO): Promise<AttachmentResult>;
  deleteAttachment(data: DeleteAttachmentDTO): Promise<AttachmentResult>;
  getUserAttachments(userId: string): Promise<AttachmentsResult>;

  // File Operations
  uploadFile(data: UploadFileDTO): Promise<UploadResult>;
  validateFile(data: ValidateFileDTO): Promise<ValidationResult>;
  getFileInfo(file: File): FileInfoDTO;
  convertFileToBuffer(file: File): Promise<Buffer>;
  convertFileToBase64(file: File): Promise<string>;

  // Utilities
  generateUniqueFilename(originalName: string): string;
  getFileExtension(filename: string): string;
  getMimeType(filename: string): string;
  formatFileSize(bytes: number): string;
  isImageFile(filename: string): boolean;
  isDocumentFile(filename: string): boolean;
  sanitizeFilename(filename: string): string;
  getDefaultAllowedTypes(type: string): string[];
  getDefaultMaxSize(type: string): number;
}

// Service implementation
export class UploadService implements IUploadService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  // Cloudinary Uploads
  async uploadToCloudinary(data: UploadToCloudinaryDTO): Promise<CloudinaryResult> {
    try {
      const bytes = await data.file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64String = buffer.toString('base64');
      const dataURI = `data:${data.file.type};base64,${base64String}`;

      const result = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload(
          dataURI,
          {
            folder: data.folder,
            resource_type: data.resourceType || 'image',
            type: 'upload',
            access_mode: 'public',
            use_filename: true,
            unique_filename: true,
            public_id: data.publicId,
            transformation: data.transformation,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
      });

      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        secureUrl: result.secure_url
      };
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload to Cloudinary'
      };
    }
  }

  async uploadAvatar(userId: string, file: File): Promise<UploadResult> {
    try {
      // Validate file
      const validation = await this.validateFile({
        file,
        allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        maxSize: 5 * 1024 * 1024 // 5MB
      });

      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid file'
        };
      }

      const result = await this.uploadToCloudinary({
        file,
        folder: 'avatars',
        resourceType: 'image',
        transformation: {
          width: 200,
          height: 200,
          crop: 'fill',
          gravity: 'face'
        }
      });

      if (!result.success) {
        return { success: false, error: result.error };
      }

      // Update user avatar
      await this.userRepository.updateUser(userId, { avatar: result.url });

      return {
        success: true,
        file: {
          name: file.name,
          size: file.size,
          type: file.type,
          url: result.url
        },
        url: result.url
      };
    } catch (error) {
      console.error('Avatar upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload avatar'
      };
    }
  }

  async uploadImage(file: File, folder: string = 'images'): Promise<UploadResult> {
    try {
      const validation = await this.validateFile({
        file,
        allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        maxSize: 10 * 1024 * 1024 // 10MB
      });

      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid image file'
        };
      }

      const result = await this.uploadToCloudinary({
        file,
        folder,
        resourceType: 'image'
      });

      if (!result.success) {
        return { success: false, error: result.error };
      }

      return {
        success: true,
        file: {
          name: file.name,
          size: file.size,
          type: file.type,
          url: result.url
        },
        url: result.url
      };
    } catch (error) {
      console.error('Image upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload image'
      };
    }
  }

  async deleteFromCloudinary(publicId: string): Promise<boolean> {
    try {
      await new Promise((resolve, reject) => {
        cloudinary.uploader.destroy(publicId, (error, result) => {
          if (error) reject(error);
          else resolve(result);
        });
      });
      return true;
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      return false;
    }
  }

  // Attachment Management
  async saveAttachment(data: SaveAttachmentDTO): Promise<AttachmentResult> {
    try {
      // Validate file
      const validation = await this.validateFile({
        file: data.file,
        maxSize: 50 * 1024 * 1024 // 50MB
      });

      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid file'
        };
      }

      // Convert file to buffer
      const buffer = await this.convertFileToBuffer(data.file);
      
      const attachment = {
        name: this.generateUniqueFilename(data.file.name),
        originalName: data.file.name,
        data: buffer,
        type: data.file.type || this.getMimeType(data.file.name),
        size: data.file.size,
        uploadedAt: new Date(),
        description: data.description,
        category: data.category
      };

      // Save to user's attachments
      const user = await this.userRepository.findUserById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      if (!user.attachments) {
        user.attachments = [];
      }

      user.attachments.push(attachment);
      await user.save();

      return {
        success: true,
        attachment: {
          name: attachment.name,
          originalName: attachment.originalName,
          size: attachment.size,
          type: attachment.type,
          uploadedAt: attachment.uploadedAt,
          description: attachment.description,
          category: attachment.category
        }
      };
    } catch (error) {
      console.error('Save attachment error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save attachment'
      };
    }
  }

  async getAttachments(data: GetAttachmentsDTO): Promise<AttachmentsResult> {
    try {
      const page = data.page || 1;
      const limit = data.limit || 10;
      const skip = (page - 1) * limit;

      const user = await this.userRepository.findUserById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      let attachments = user.attachments || [];

      // Filter by category
      if (data.category) {
        attachments = attachments.filter((att: any) => att.category === data.category);
      }

      // Sort
      const sortBy = data.sortBy || 'uploadedAt';
      const sortOrder = data.sortOrder === 'asc' ? 1 : -1;
      attachments.sort((a: any, b: any) => {
        if (a[sortBy] < b[sortBy]) return -1 * sortOrder;
        if (a[sortBy] > b[sortBy]) return 1 * sortOrder;
        return 0;
      });

      const total = attachments.length;
      const paginatedAttachments = attachments.slice(skip, skip + limit);

      const formattedAttachments = paginatedAttachments.map((att: any) => ({
        name: att.name,
        originalName: att.originalName,
        size: att.size,
        type: att.type,
        uploadedAt: att.uploadedAt,
        description: att.description,
        category: att.category,
        formattedSize: this.formatFileSize(att.size)
      }));

      return {
        success: true,
        attachments: formattedAttachments,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Get attachments error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get attachments'
      };
    }
  }

  async getAttachment(data: GetAttachmentDTO): Promise<AttachmentResult> {
    try {
      const user = await this.userRepository.findUserById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const attachment = user.attachments?.find((att: any) => att.name === data.filename);
      if (!attachment) {
        return { success: false, error: 'Attachment not found' };
      }

      return {
        success: true,
        attachment: {
          name: attachment.name,
          originalName: attachment.originalName,
          data: attachment.data,
          type: attachment.type,
          size: attachment.size,
          uploadedAt: attachment.uploadedAt,
          description: attachment.description,
          category: attachment.category
        }
      };
    } catch (error) {
      console.error('Get attachment error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get attachment'
      };
    }
  }

  async deleteAttachment(data: DeleteAttachmentDTO): Promise<AttachmentResult> {
    try {
      const user = await this.userRepository.findUserById(data.userId);
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      const attachmentIndex = user.attachments?.findIndex((att: any) => att.name === data.filename);
      if (attachmentIndex === -1 || attachmentIndex === undefined) {
        return { success: false, error: 'Attachment not found' };
      }

      const deletedAttachment = user.attachments[attachmentIndex];
      user.attachments.splice(attachmentIndex, 1);
      await user.save();

      return {
        success: true,
        attachment: {
          name: deletedAttachment.name,
          originalName: deletedAttachment.originalName,
          size: deletedAttachment.size,
          type: deletedAttachment.type,
          uploadedAt: deletedAttachment.uploadedAt
        }
      };
    } catch (error) {
      console.error('Delete attachment error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete attachment'
      };
    }
  }

  async getUserAttachments(userId: string): Promise<AttachmentsResult> {
    return this.getAttachments({ userId });
  }

  // File Operations
  async uploadFile(data: UploadFileDTO): Promise<UploadResult> {
    try {
      const allowedTypes = data.allowedTypes || this.getDefaultAllowedTypes(data.type);
      const maxSize = data.maxSize || this.getDefaultMaxSize(data.type);

      const validation = await this.validateFile({
        file: data.file,
        allowedTypes,
        maxSize
      });

      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors?.join(', ') || 'Invalid file'
        };
      }

      switch (data.type) {
        case 'avatar':
          return this.uploadAvatar(data.userId, data.file);
        case 'image':
          return this.uploadImage(data.file, data.folder);
        case 'attachment':
          const result = await this.saveAttachment({
            userId: data.userId,
            file: data.file
          });
          return {
            success: result.success,
            file: result.attachment,
            error: result.error
          };
        default:
          return { success: false, error: 'Unsupported file type' };
      }
    } catch (error) {
      console.error('Upload file error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload file'
      };
    }
  }

  async validateFile(data: ValidateFileDTO): Promise<ValidationResult> {
    const errors: string[] = [];

    if (!data.file) {
      errors.push('No file provided');
      return { valid: false, errors };
    }

    // Check file size
    if (data.maxSize && data.file.size > data.maxSize) {
      const maxSizeMB = data.maxSize / (1024 * 1024);
      errors.push(`File size must be less than ${maxSizeMB}MB`);
    }

    if (data.minSize && data.file.size < data.minSize) {
      const minSizeKB = data.minSize / 1024;
      errors.push(`File size must be at least ${minSizeKB}KB`);
    }

    // Check file type
    if (data.allowedTypes && data.allowedTypes.length > 0) {
      if (!data.allowedTypes.includes(data.file.type)) {
        errors.push(`File type not allowed. Allowed types: ${data.allowedTypes.join(', ')}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  getFileInfo(file: File): FileInfoDTO {
    return {
      filename: this.generateUniqueFilename(file.name),
      originalName: file.name,
      size: file.size,
      type: file.type || this.getMimeType(file.name),
      uploadedAt: new Date()
    };
  }

  async convertFileToBuffer(file: File): Promise<Buffer> {
    const bytes = await file.arrayBuffer();
    return Buffer.from(bytes);
  }

  async convertFileToBase64(file: File): Promise<string> {
    const buffer = await this.convertFileToBuffer(file);
    return buffer.toString('base64');
  }

  // Utilities
  generateUniqueFilename(originalName: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const extension = this.getFileExtension(originalName);
    const sanitizedName = this.sanitizeFilename(originalName.replace(extension, ''));
    return `${sanitizedName}_${timestamp}_${random}${extension}`;
  }

  getFileExtension(filename: string): string {
    return filename.substring(filename.lastIndexOf('.'));
  }

  getMimeType(filename: string): string {
    const extension = this.getFileExtension(filename).toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.txt': 'text/plain',
      '.zip': 'application/zip',
      '.rar': 'application/x-rar-compressed'
    };
    return mimeTypes[extension] || 'application/octet-stream';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  isImageFile(filename: string): boolean {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
    const extension = this.getFileExtension(filename).toLowerCase();
    return imageExtensions.includes(extension);
  }

  isDocumentFile(filename: string): boolean {
    const documentExtensions = ['.pdf', '.doc', '.docx', '.txt', '.rtf'];
    const extension = this.getFileExtension(filename).toLowerCase();
    return documentExtensions.includes(extension);
  }

  sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  }

  getDefaultAllowedTypes(type: string): string[] {
    const typeMap: { [key: string]: string[] } = {
      avatar: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
      attachment: ['*/*']
    };
    return typeMap[type] || ['*/*'];
  }

  getDefaultMaxSize(type: string): number {
    const sizeMap: { [key: string]: number } = {
      avatar: 5 * 1024 * 1024, // 5MB
      image: 10 * 1024 * 1024, // 10MB
      document: 20 * 1024 * 1024, // 20MB
      attachment: 50 * 1024 * 1024 // 50MB
    };
    return sizeMap[type] || 10 * 1024 * 1024; // Default 10MB
  }
} 