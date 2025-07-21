'use client';

import { ProfileFormData } from './types';
import ProfilePictureUpload from './ProfilePictureUpload';
import BasicInfoForm from './BasicInfoForm';
import LanguageInput from './LanguageInput';
import ContactInfoForm from './ContactInfoForm';

interface UserProfileFormProps {
  formData: ProfileFormData;
  errors: Record<string, string>;
  loading: boolean;
  uploading: boolean;
  avatarTimestamp: number;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onLanguagesChange: (languages: string[]) => void;
  onFileUpload: (file: File | undefined) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export default function UserProfileForm({
  formData,
  errors,
  loading,
  uploading,
  avatarTimestamp,
  onInputChange,
  onLanguagesChange,
  onFileUpload,
  onSubmit,
  onCancel
}: UserProfileFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-black">Edit Profile</h2>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
      
      <div className="space-y-6">
        <ProfilePictureUpload
          avatar={formData.avatar || ''}
          avatarTimestamp={avatarTimestamp}
          uploading={uploading}
          onFileUpload={onFileUpload}
        />

        <BasicInfoForm
          formData={{
            name: formData.name || '',
            dob: formData.dob || '',
            gender: formData.gender || ''
          }}
          errors={errors}
          onInputChange={onInputChange}
        />

        <LanguageInput
          languages={formData.languages || []}
          errors={errors}
          onLanguagesChange={onLanguagesChange}
        />

        <ContactInfoForm
          address={formData.address || {
            houseFlatName: '',
            locality: '',
            city: '',
            state: '',
            pincode: ''
          }}
          phoneNumber={formData.phoneNumber || ''}
          errors={errors}
          onInputChange={onInputChange}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${
              loading 
                ? 'bg-indigo-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </form>
  );
} 