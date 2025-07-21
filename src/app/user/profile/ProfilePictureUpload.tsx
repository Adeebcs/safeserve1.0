'use client';

import Image from 'next/image';

interface ProfilePictureUploadProps {
  avatar: string;
  avatarTimestamp: number;
  uploading: boolean;
  onFileUpload: (file: File | undefined) => void;
}

export default function ProfilePictureUpload({ 
  avatar, 
  avatarTimestamp, 
  uploading, 
  onFileUpload 
}: ProfilePictureUploadProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-black">Profile Picture</h3>
      <div className="flex items-center space-x-4">
        <div className="relative w-24 h-24">
          <Image
            src={`${avatar || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}?t=${avatarTimestamp}`}
            alt="Profile"
            fill
            className="rounded-full object-cover"
          />
        </div>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onFileUpload(e.target.files?.[0])}
            className="hidden"
            id="avatar-upload"
          />
          <label
            htmlFor="avatar-upload"
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50 cursor-pointer"
          >
            {uploading ? 'Uploading...' : 'Change Photo'}
          </label>
        </div>
      </div>
    </div>
  );
} 