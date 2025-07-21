'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ChangePassword from '@/components/ChangePassword';
import { validation, ValidationError, validateForm } from '@/lib/utils/validation';
import UserHeader from '@/components/UserHeader';
import { userFetch, userFetchJson } from '@/lib/userFetch';
import { Profile, ProfileFormData } from './types';
import UserProfileView from './UserProfileView';
import UserProfileForm from './UserProfileForm';
import { replaceAlert, showWarning } from '@/lib/utils/toastUtils';

export default function UserProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [avatarTimestamp, setAvatarTimestamp] = useState(Date.now());
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    dob: '',
    gender: '',
    languages: [],
    address: {
      houseFlatName: '',
      locality: '',
      city: '',
      state: '',
      pincode: ''
    },
    phoneNumber: '',
    avatar: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userFetchJson('/api/user/profile');

        if (!data.success) {
          console.error('Profile fetch failed:', data);
          throw new Error(data.error || 'Failed to fetch profile');
        }

        console.log('Profile data received:', data);
        
        if (!data.user || data.user.role !== 'user') {
          router.push('/login');
          return;
        }

        setProfile(data.user);
        setFormData({
          name: data.user.name || '',
          dob: data.user.dob || '',
          gender: data.user.gender || '',
          languages: data.user.languages || [],
          address: data.user.address || {
            houseFlatName: '',
            locality: '',
            city: '',
            state: '',
            pincode: ''
          },
          phoneNumber: data.user.phoneNumber || '',
          avatar: data.user.avatar || ''
        });
      } catch (error) {
        console.error('Profile fetch failed:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const field = name.split('.')[1] as keyof Profile['address'];
      setFormData((prev: ProfileFormData) => ({
        ...prev,
        address: {
          ...(prev.address || {
            houseFlatName: '',
            locality: '',
            city: '',
            state: '',
            pincode: ''
          }),
          [field]: value
        }
      }));
    } else {
      setFormData((prev: ProfileFormData) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleLanguagesChange = (languages: string[]) => {
    setFormData(prev => ({
      ...prev,
      languages
    }));
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;

    setUploading(true);
    try {
      console.log('Starting file upload:', {
        name: file.name,
        type: file.type,
        size: file.size
      });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'avatar');

      const response = await userFetch('/api/upload', {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type for FormData
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        console.error('Upload error response:', {
          status: response.status,
          statusText: response.statusText,
          data: responseData
        });
        throw new Error(responseData.error || responseData.details || 'Upload failed');
      }

      console.log('Upload successful:', responseData);

      // Debug: Check the response structure
      console.log('Response data structure:', {
        hasSecureUrl: !!responseData.secure_url,
        hasUrl: !!responseData.url,
        hasFile: !!responseData.file,
        fullResponse: responseData
      });

      // Use the correct property from the response
      const avatarUrl = responseData.url || responseData.file?.url || responseData.secure_url;
      console.log('Avatar URL to set:', avatarUrl);

      setProfile(prev => prev ? { ...prev, avatar: avatarUrl } : null);
      setFormData(prev => ({ ...prev, avatar: avatarUrl }));
      setAvatarTimestamp(Date.now());
    } catch (error: any) {
      console.error('Upload error:', {
        message: error.message,
        stack: error.stack
      });
      replaceAlert.fileUploadError(error.message);
    } finally {
      setUploading(false);
    }
  };

  const validateProfileForm = () => {
    const values = {
      name: formData.name || '',
      phone: formData.phoneNumber || '',
      address: formData.address?.houseFlatName || '',
      pincode: formData.address?.pincode || '',
      language: formData.languages?.join(', ') || '',
      avatar: formData.avatar || ''
    };
    const rules = {
      name: [
        validation.isRequired,
        validation.isValidName,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Name should not have leading or trailing spaces'
        }
      ],
      phone: [
        validation.isRequired,
        validation.isValidPhoneNumber,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Phone number should not have leading or trailing spaces'
        }
      ],
      address: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Address should not have leading or trailing spaces'
        }
      ],
      pincode: [
        validation.isRequired,
        validation.isValidPincode,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Pincode should not have leading or trailing spaces'
        }
      ],
      language: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Language should not have leading or trailing spaces'
        }
      ]
    };

    const validationErrors = validateForm(values, rules);
    const errorMap: Record<string, string> = {};
    validationErrors.forEach(error => {
      errorMap[error.field] = error.message;
    });
    setErrors(errorMap);
    
    // Show toast for validation errors
    if (validationErrors.length > 0) {
      const firstError = validationErrors[0];
      showWarning(firstError.message);
    }
    
    return validationErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = validateProfileForm();
    if (!isValid) {
      return;
    }

    setLoading(true);
    try {
      const response = await userFetch('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Profile update failed:', data);
        throw new Error(data.error || 'Failed to update profile');
      }

      if (!data.success) {
        console.error('Profile update failed:', data);
        throw new Error(data.error || 'Failed to update profile');
      }

      console.log('Profile updated successfully:', data);
      
      // Refresh profile data from server to ensure we have the latest data
      try {
        const profileResponse = await userFetchJson('/api/user/profile');
        if (profileResponse.success && profileResponse.user) {
          setProfile(profileResponse.user);
          setFormData({
            name: profileResponse.user.name || '',
            dob: profileResponse.user.dob || '',
            gender: profileResponse.user.gender || '',
            languages: profileResponse.user.languages || [],
            address: profileResponse.user.address || {
              houseFlatName: '',
              locality: '',
              city: '',
              state: '',
              pincode: ''
            },
            phoneNumber: profileResponse.user.phoneNumber || '',
            avatar: profileResponse.user.avatar || ''
          });
        }
      } catch (refreshError) {
        console.error('Failed to refresh profile data:', refreshError);
        // Don't throw here, just log the error
      }
      
      setIsEditing(false);
      setErrors({});
      replaceAlert.profileUpdated();
    } catch (error: any) {
      console.error('Profile update failed:', error);
      replaceAlert.profileError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-100">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <p className="text-gray-500">Failed to load profile. Please refresh the page.</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />

      <main className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg p-6">
            {!isEditing ? (
              <UserProfileView
                profile={profile}
                avatarTimestamp={avatarTimestamp}
                onEdit={() => setIsEditing(true)}
              />
            ) : (
              <UserProfileForm
                formData={formData}
                errors={errors}
                loading={loading}
                uploading={uploading}
                avatarTimestamp={avatarTimestamp}
                onInputChange={handleInputChange}
                onLanguagesChange={handleLanguagesChange}
                onFileUpload={handleFileUpload}
                onSubmit={handleSubmit}
                onCancel={() => setIsEditing(false)}
              />
            )}
          </div>
        </div>
      </main>
      
      {showChangePassword && (
        <ChangePassword onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
} 