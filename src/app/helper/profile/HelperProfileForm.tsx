'use client';

import ProfilePictureUpload from './ProfilePictureUpload';
import ServiceSelector from './ServiceSelector';
import LanguageInput from './LanguageInput';
import ExperienceInput from './ExperienceInput';
import AchievementInput from './AchievementInput';
import AttachmentManager from './AttachmentManager';
import { ProfileFormData, Service } from './types';

interface HelperProfileFormProps {
  formData: ProfileFormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  getFieldError: (fieldName: string) => string | undefined;
  avatarTimestamp: number;
  uploading: boolean;
  availableServices: Service[];
  onAvatarUpload: (file: File) => Promise<void>;
  onAttachmentUpload: (file: File) => Promise<void>;
  onAttachmentRemove: (attachmentName: string) => void;
  onServiceAdd: (serviceId: string) => void;
  onServiceRemove: (serviceId: string) => void;
  onLanguageAdd: (language: string) => void;
  onLanguageRemove: (index: number) => void;
  onExperienceAdd: (experience: string) => void;
  onAchievementAdd: (achievement: string) => void;
  onAchievementRemove: (index: number) => void;
}

export default function HelperProfileForm({
  formData,
  onInputChange,
  getFieldError,
  avatarTimestamp,
  uploading,
  availableServices,
  onAvatarUpload,
  onAttachmentUpload,
  onAttachmentRemove,
  onServiceAdd,
  onServiceRemove,
  onLanguageAdd,
  onLanguageRemove,
  onExperienceAdd,
  onAchievementAdd,
  onAchievementRemove
}: HelperProfileFormProps) {
  return (
    <div className="space-y-6">
      <ProfilePictureUpload
        avatarUrl={formData.avatar || ''}
        onUpload={onAvatarUpload}
        uploading={uploading}
        timestamp={avatarTimestamp}
      />

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name || ''}
            onChange={onInputChange}
            className={`mt-1 block w-full rounded-md border ${
              getFieldError('name') ? 'border-red-500' : 'border-gray-300'
            } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
          />
          {getFieldError('name') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('name')}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
          <input
            type="date"
            name="dob"
            value={formData.dob || ''}
            onChange={onInputChange}
            className={`mt-1 block w-full rounded-md border ${
              getFieldError('dob') ? 'border-red-500' : 'border-gray-300'
            } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
          />
          {getFieldError('dob') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('dob')}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Gender</label>
          <select
            name="gender"
            value={formData.gender || ''}
            onChange={onInputChange}
            className={`mt-1 block w-full rounded-md border ${
              getFieldError('gender') ? 'border-red-500' : 'border-gray-300'
            } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          {getFieldError('gender') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('gender')}</p>
          )}
        </div>
      </div>

      <ServiceSelector
        services={formData.services || []}
        availableServices={availableServices}
        onServiceAdd={onServiceAdd}
        onServiceRemove={onServiceRemove}
        error={getFieldError('services')}
      />

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Professional Details</h3>
        
        <LanguageInput
          languages={formData.languages || []}
          onAdd={onLanguageAdd}
          onRemove={onLanguageRemove}
          error={getFieldError('language')}
        />

        <ExperienceInput
          experience={formData.experience || ''}
          onAdd={onExperienceAdd}
        />

        <AchievementInput
          achievements={formData.achievements || []}
          onAdd={onAchievementAdd}
          onRemove={onAchievementRemove}
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Contact Information</h3>
        
        <div className="space-y-4">
          <h4 className="text-md font-medium text-gray-900">Address</h4>
          <div>
            <label className="block text-sm font-medium text-gray-700">House/Flat Name</label>
            <input
              type="text"
              name="address.houseFlatName"
              value={formData.address?.houseFlatName || ''}
              onChange={onInputChange}
              className={`mt-1 block w-full rounded-md border ${
                getFieldError('address') ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
            />
            {getFieldError('address') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Locality</label>
            <input
              type="text"
              name="address.locality"
              value={formData.address?.locality || ''}
              onChange={onInputChange}
              className={`mt-1 block w-full rounded-md border ${
                getFieldError('address') ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
            />
            {getFieldError('address') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">City</label>
            <input
              type="text"
              name="address.city"
              value={formData.address?.city || ''}
              onChange={onInputChange}
              className={`mt-1 block w-full rounded-md border ${
                getFieldError('address') ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
            />
            {getFieldError('address') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">State</label>
            <input
              type="text"
              name="address.state"
              value={formData.address?.state || ''}
              onChange={onInputChange}
              className={`mt-1 block w-full rounded-md border ${
                getFieldError('address') ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
            />
            {getFieldError('address') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Pincode</label>
            <input
              type="text"
              name="address.pincode"
              value={formData.address?.pincode || ''}
              onChange={onInputChange}
              className={`mt-1 block w-full rounded-md border ${
                getFieldError('pincode') ? 'border-red-500' : 'border-gray-300'
              } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
            />
            {getFieldError('pincode') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('pincode')}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            value={formData.phoneNumber || ''}
            onChange={onInputChange}
            className={`mt-1 block w-full rounded-md border ${
              getFieldError('phone') ? 'border-red-500' : 'border-gray-300'
            } shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900`}
          />
          {getFieldError('phone') && (
            <p className="mt-1 text-sm text-red-600">{getFieldError('phone')}</p>
          )}
        </div>
      </div>

      <AttachmentManager
        attachments={formData.attachments || []}
        onUpload={onAttachmentUpload}
        onRemove={onAttachmentRemove}
        uploading={uploading}
      />
    </div>
  );
} 