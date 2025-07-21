'use client';

import Image from 'next/image';
import { Profile } from './types';

interface UserProfileViewProps {
  profile: Profile;
  avatarTimestamp: number;
  onEdit: () => void;
}

export default function UserProfileView({ profile, avatarTimestamp, onEdit }: UserProfileViewProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-black">Profile Information</h2>
        <button
          onClick={onEdit}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Edit Profile
        </button>
      </div>
      <div className="space-y-4">
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative w-24 h-24">
            <Image
              src={`${profile.avatar || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}?t=${avatarTimestamp}`}
              alt="Profile"
              fill
              className="rounded-full object-cover"
            />
          </div>
          <div>
            <h3 className="text-lg font-medium text-black">{profile.name}</h3>
            <p className="text-black">{profile.email}</p>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-medium text-black">Basic Information</h3>
          <p><span className="font-semibold text-black">Date of Birth:</span> <span className="text-black">{profile.dob || 'Not set'}</span></p>
          <p><span className="font-semibold text-black">Gender:</span> <span className="text-black">{profile.gender || 'Not set'}</span></p>
        </div>
        <div>
          <h3 className="text-lg font-medium text-black">Languages</h3>
          <p><span className="text-black">{profile.languages?.join(', ') || 'Not set'}</span></p>
        </div>
        <div>
          <h3 className="text-lg font-medium text-black">Contact Information</h3>
          <div className="space-y-4">
            <h4 className="text-md font-medium text-black">Address</h4>
            <p><span className="font-semibold text-black">House/Flat Name:</span> <span className="text-black">{profile.address?.houseFlatName || 'Not set'}</span></p>
            <p><span className="font-semibold text-black">Locality:</span> <span className="text-black">{profile.address?.locality || 'Not set'}</span></p>
            <p><span className="font-semibold text-black">City:</span> <span className="text-black">{profile.address?.city || 'Not set'}</span></p>
            <p><span className="font-semibold text-black">State:</span> <span className="text-black">{profile.address?.state || 'Not set'}</span></p>
            <p><span className="font-semibold text-black">Pincode:</span> <span className="text-black">{profile.address?.pincode || 'Not set'}</span></p>
          </div>
          <p className="mt-4"><span className="font-semibold text-black">Phone Number:</span> <span className="text-black">{profile.phoneNumber || 'Not set'}</span></p>
        </div>
      </div>
    </div>
  );
} 