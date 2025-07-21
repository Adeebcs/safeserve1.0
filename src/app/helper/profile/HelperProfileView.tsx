'use client';

import Image from 'next/image';
import { DocumentIcon } from '@heroicons/react/24/outline';
import { Profile, Service } from './types';

interface HelperProfileViewProps {
  profile: Profile;
  availableServices: Service[];
  onEdit: () => void;
  onRemoveAttachment: (attachmentName: string) => void;
}

export default function HelperProfileView({
  profile,
  availableServices,
  onEdit,
  onRemoveAttachment
}: HelperProfileViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
        <button
          onClick={onEdit}
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Edit Profile
        </button>
      </div>
      
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="relative w-24 h-24">
            <Image
              src={profile.avatar || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}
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
          <p>
            <span className="font-semibold text-black">Verification Status:</span>{' '}
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
              profile.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {profile.isVerified ? 'Verified' : 'Not Verified'}
            </span>
          </p>
        </div>
        
        <div>
          <h3 className="text-lg font-medium text-black">Professional Details</h3>
          <p><span className="font-semibold text-black">Languages:</span> <span className="text-black">{profile.languages?.join(', ') || 'Not set'}</span></p>
          <p><span className="font-semibold text-black">Experience:</span> <span className="text-black">{profile.experience || 'Not set'}</span></p>
          <p><span className="font-semibold text-black">Achievements:</span> <span className="text-black">{profile.achievements?.join(', ') || 'Not set'}</span></p>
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

        {profile.attachments && profile.attachments.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-black mb-3">Attachments</h3>
            <div className="space-y-2">
              {profile.attachments.map((attachment, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div className="flex items-center space-x-3">
                    <DocumentIcon className="h-6 w-6 text-black" />
                    <a
                      href={`/api/attachments/${attachment.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      {attachment.name}
                    </a>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-black">
                      {(attachment.size / 1024).toFixed(1)} KB
                    </span>
                    <button
                      onClick={() => onRemoveAttachment(attachment.name)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-lg font-medium text-gray-900">Services</h3>
          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.services?.map((serviceId) => {
              const service = availableServices.find(s => s._id === serviceId);
              return service ? (
                <div key={serviceId} className="bg-gray-50 p-3 rounded-md">
                  <h4 className="font-medium text-gray-900">{service.name}</h4>
                  {service.description && (
                    <p className="text-sm text-gray-500">{service.description}</p>
                  )}
                </div>
              ) : null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
} 