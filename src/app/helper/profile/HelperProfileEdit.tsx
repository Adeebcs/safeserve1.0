'use client';

import HelperProfileForm from './HelperProfileForm';
import { ProfileFormData, Service } from './types';

interface HelperProfileEditProps {
  formData: ProfileFormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  getFieldError: (fieldName: string) => string | undefined;
  avatarTimestamp: number;
  uploading: boolean;
  availableServices: Service[];
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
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

export default function HelperProfileEdit({
  formData,
  onInputChange,
  getFieldError,
  avatarTimestamp,
  uploading,
  availableServices,
  onCancel,
  onSubmit,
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
}: HelperProfileEditProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
      
      <HelperProfileForm
        formData={formData}
        onInputChange={onInputChange}
        getFieldError={getFieldError}
        avatarTimestamp={avatarTimestamp}
        uploading={uploading}
        availableServices={availableServices}
        onAvatarUpload={onAvatarUpload}
        onAttachmentUpload={onAttachmentUpload}
        onAttachmentRemove={onAttachmentRemove}
        onServiceAdd={onServiceAdd}
        onServiceRemove={onServiceRemove}
        onLanguageAdd={onLanguageAdd}
        onLanguageRemove={onLanguageRemove}
        onExperienceAdd={onExperienceAdd}
        onAchievementAdd={onAchievementAdd}
        onAchievementRemove={onAchievementRemove}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
} 