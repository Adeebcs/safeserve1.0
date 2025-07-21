'use client';

import Image from 'next/image';

interface ProfilePictureUploadProps {
  avatarUrl: string;
  onUpload: (file: File) => Promise<void>;
  uploading: boolean;
  timestamp: number;
}

export default function ProfilePictureUpload({
  avatarUrl,
  onUpload,
  uploading,
  timestamp
}: ProfilePictureUploadProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Profile Picture</h3>
      <div className="flex items-center space-x-4">
        <div className="relative w-24 h-24">
          <Image
            src={`${avatarUrl || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}?t=${timestamp}`}
            alt="Profile"
            fill
            className="rounded-full object-cover"
          />
        </div>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="avatar-upload"
          />
          <label
            htmlFor="avatar-upload"
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 cursor-pointer"
          >
            {uploading ? 'Uploading...' : 'Change Photo'}
          </label>
        </div>
      </div>
    </div>
  );
} 