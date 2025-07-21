import { User } from '../models/User';
import dbConnect from '../db';
import { IUserRepository } from './interfaces';

interface Attachment {
  name: string;
  data?: Buffer;
  type: string;
  size: number;
  uploadedAt: Date;
}

export class UserRepository implements IUserRepository {
  async createUser(userData: any) {
    await dbConnect();
    console.log('Creating new user with data:', {
      email: userData.email,
      role: userData.role,
      isBlocked: userData.isBlocked,
      isDeleted: userData.isDeleted,
      isVerified: userData.isVerified
    });

    const user = new User(userData);
    
    
    console.log('User document before save:', {
      email: user.email,
      role: user.role,
      isBlocked: user.isBlocked,
      isDeleted: user.isDeleted,
      isVerified: user.isVerified
    });

    const savedUser = await user.save();
    
    console.log('Saved user document:', {
      email: savedUser.email,
      role: savedUser.role,
      isBlocked: savedUser.isBlocked,
      isDeleted: savedUser.isDeleted,
      isVerified: savedUser.isVerified
    });

    return savedUser;
  }

  async findUserByEmail(email: string) {
    await dbConnect();
    console.log('Finding user by email:', email);
    return User.findOne({ email });
  }

  async findUserByGoogleId(googleId: string) {
    await dbConnect();
    console.log('Finding user by Google ID:', googleId);
    return User.findOne({ googleId });
  }

  async findUserById(id: string) {
    await dbConnect();
    console.log('Finding user by ID:', id);
    const user = await User.findById(id);
    if (user) {
      console.log('User found with attachments:', user.attachments?.length || 0);
    }
    return user;
  }

  async updateUser(id: string, updateData: any) {
    await dbConnect();
    console.log('Updating user:', id);
    console.log('Update data received:', updateData);

    const currentUser = await User.findById(id);
    if (!currentUser) {
      throw new Error('User not found');
    }

    // Handle attachments separately
    if (updateData.attachments) {
      const updatedAttachments = updateData.attachments.map((newAttachment: Attachment) => {
        const existingAttachment = currentUser.attachments?.find(
          (a: Attachment) => a.name === newAttachment.name
        );
          return {
            ...newAttachment,
          data: existingAttachment?.data || undefined
          };
      });
      updateData.attachments = updatedAttachments;
    }

    // Handle refreshTokens separately
    if (updateData.$pull?.refreshTokens) {
      await User.findByIdAndUpdate(id, {
        $pull: { refreshTokens: updateData.$pull.refreshTokens }
      });
      delete updateData.$pull;
    }

    if (updateData.$push?.refreshTokens) {
      await User.findByIdAndUpdate(id, {
        $push: { refreshTokens: updateData.$push.refreshTokens }
      });
      delete updateData.$push;
    }

    // Clean undefined and empty string values
    const cleanedData = Object.entries(updateData).reduce((acc: any, [key, value]) => {
      if (value !== undefined && value !== '') {
        acc[key] = value;
      }
      return acc;
    }, {});

    console.log('Cleaned update data:', cleanedData);

    // Update the rest of the data if there's anything to update
    if (Object.keys(cleanedData).length > 0) {
      const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set: cleanedData },
        { new: true, runValidators: true }
      );

      if (!updatedUser) {
        throw new Error('Failed to update user');
      }

      return updatedUser;
    }

    // If there was no other data to update, return the current user
    return currentUser;
  }

  async deleteUser(id: string) {
    await dbConnect();
    return User.findByIdAndDelete(id);
  }

  // Base repository methods
  async findById(id: string) {
    return this.findUserById(id);
  }

  async create(data: any) {
    return this.createUser(data);
  }

  async update(id: string, updateData: any) {
    return this.updateUser(id, updateData);
  }

  async delete(id: string) {
    return this.deleteUser(id);
  }
} 