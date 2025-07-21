'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ChangePassword from '@/components/ChangePassword';
import { validation, ValidationError, validateForm } from '@/lib/utils/validation';
import HelperHeader from '@/components/HelperHeader';
import HelperFooter from '@/components/HelperFooter';
import { userFetch, userFetchJson } from '@/lib/userFetch';
import HelperProfileView from './HelperProfileView';
import HelperProfileEdit from './HelperProfileEdit';
import { Profile, Service, ProfileFormData } from './types';
import { replaceAlert, showError, showWarning } from '@/lib/utils/toastUtils';

export default function HelperProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [avatarTimestamp, setAvatarTimestamp] = useState(Date.now());
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    dob: '',
    gender: '',
    languages: [],
    experience: '',
    achievements: [],
    address: {
      houseFlatName: '',
      locality: '',
      city: '',
      state: '',
      pincode: ''
    },
    phoneNumber: '',
    avatar: '',
    attachments: [],
    education: '',
    services: [],
    certifications: []
  });
  const [uploading, setUploading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [availableServices, setAvailableServices] = useState<Service[]>([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        console.log('Helper Profile - Starting profile fetch...');
        const data = await userFetchJson('/api/helper/profile');
        console.log('Helper Profile - Raw response data:', data);

        if (!data.success) {
          console.error('Helper Profile - Profile fetch failed:', data);
          throw new Error(data.error || 'Failed to fetch profile');
        }

        console.log('Helper Profile - Profile data received:', data);
        console.log('Helper Profile - data.user:', data.user);
        console.log('Helper Profile - data.user.role:', data.user?.role);
        
        // Check if data.user exists
        if (!data.user) {
          console.error('Helper Profile - No user data in response');
          router.push('/login');
          return;
        }

        // Check role
        if (data.user.role !== 'helper') {
          console.error('Helper Profile - Role check failed:', {
            hasUser: !!data.user,
            userRole: data.user?.role,
            expectedRole: 'helper'
          });
          router.push('/login');
          return;
        }

        console.log('Helper Profile - Role check passed, setting profile data');

        // Ensure achievements is always an array
        const formattedData = {
          ...data.user,
          achievements: Array.isArray(data.user.achievements) ? data.user.achievements : 
                       (data.user.achievements ? [data.user.achievements] : [])
        };

        setProfile(formattedData);
        setFormData({
          name: formattedData.name || '',
          dob: formattedData.dob || '',
          gender: formattedData.gender || '',
          languages: formattedData.languages || [],
          experience: formattedData.experience || '',
          achievements: formattedData.achievements || [],
          address: formattedData.address || {
            houseFlatName: '',
            locality: '',
            city: '',
            state: '',
            pincode: ''
          },
          phoneNumber: formattedData.phoneNumber || '',
          avatar: formattedData.avatar || '',
          attachments: formattedData.attachments || [],
          education: formattedData.education || '',
          services: formattedData.services || [],
          certifications: formattedData.certifications || []
        });
        
        console.log('Helper Profile - Profile data set successfully');
      } catch (error) {
        console.error('Helper Profile - Profile fetch failed:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        console.log('Fetching services from API...');
        const response = await userFetch('/api/services');
        console.log('Services API response status:', response.status);
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('Failed to fetch services:', errorData);
          throw new Error('Failed to fetch services');
        }
        
        const data = await response.json();
        console.log('Fetched services data:', data);
        
        if (!data.success || !Array.isArray(data.services)) {
          console.error('Invalid services data format:', data);
          return;
        }
        
        setAvailableServices(data.services);
      } catch (error) {
        console.error('Error in fetchServices:', error);
      }
    };

    fetchServices();
  }, []);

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

  const handleFileUpload = async (file: File | undefined, type: 'avatar' | 'attachment') => {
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
      formData.append('type', type);

      let response;
      if (type === 'avatar') {
        response = await userFetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await userFetch('/api/attachments', {
          method: 'POST',
          body: formData,
        });
      }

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

      if (type === 'avatar') {
        const avatarUrl = responseData.url || responseData.file?.url || responseData.secure_url;
        console.log('Avatar URL to set:', avatarUrl);
        
        setProfile(prev => prev ? { ...prev, avatar: avatarUrl } : null);
        setFormData(prev => ({ ...prev, avatar: avatarUrl }));
        setAvatarTimestamp(Date.now());
      } else {
        const newAttachment = {
          name: responseData.attachment.name,
          size: responseData.attachment.size,
          type: responseData.attachment.type,
          uploadedAt: new Date(responseData.attachment.uploadedAt)
        };
        
        setProfile(prev => prev ? {
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        } : null);
        
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        }));
      }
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

  const handleRemoveAttachment = async (attachmentName: string) => {
    try {
      const updatedAttachments = profile?.attachments?.filter(a => a.name !== attachmentName) || [];
      
      const response = await userFetch('/api/helper/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          attachments: updatedAttachments.map(attachment => ({
            name: attachment.name,
            size: attachment.size,
            type: attachment.type,
            uploadedAt: attachment.uploadedAt
          }))
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to remove attachment:', errorData);
        throw new Error('Failed to remove attachment');
      }

      const updatedProfile = await response.json();
      setProfile(updatedProfile.user);
      setFormData(prev => ({
        ...prev,
        attachments: updatedAttachments
      }));
    } catch (error) {
      console.error('Error removing attachment:', error);
      showError(error, 'Failed to remove attachment. Please try again.');
    }
  };

  const validateProfileForm = () => {
    const values = {
      name: formData.name || '',
      phone: formData.phoneNumber || '',
      address: formData.address?.houseFlatName || '',
      pincode: formData.address?.pincode || '',
      language: formData.languages?.join(', ') || '',
      avatar: formData.avatar || '',
      experience: formData.experience || '',
      education: formData.education || '',
      services: formData.services?.join(', ') || '',
      certifications: formData.certifications?.join(', ') || ''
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
      ],
      experience: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Experience should not have leading or trailing spaces'
        }
      ],
      education: [
        {
          validator: (value: string) => !value || !validation.hasLeadingTrailingWhitespace(value),
          message: 'Education should not have leading or trailing spaces'
        }
      ],
      services: [
        {
          validator: (value: string) => !value || !validation.hasLeadingTrailingWhitespace(value),
          message: 'Services should not have leading or trailing spaces'
        }
      ],
      certifications: [
        {
          validator: (value: string) => !value || !validation.hasLeadingTrailingWhitespace(value),
          message: 'Certifications should not have leading or trailing spaces'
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

  const getFieldError = (fieldName: string) => {
    return errors[fieldName];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfileForm()) {
      console.log('Form validation failed:', errors);
      return;
    }
    try {
      console.log('Submitting profile update:', formData);
      
      const response = await userFetch('/api/helper/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Profile update failed:', errorData);
        throw new Error(errorData.error || 'Failed to update profile');
      }

      const updatedProfile = await response.json();
      console.log('Profile updated successfully:', updatedProfile);
      
      setProfile(updatedProfile.user);
      setIsEditing(false);
      setErrors({});
      
      replaceAlert.profileUpdated();
    } catch (error: any) {
      console.error('Profile update error:', error);
      replaceAlert.profileError(error.message);
    }
  };

  const handleAddLanguage = () => {
    // This will be handled by the LanguageInput component
  };

  const handleRemoveLanguage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages?.filter((_, i) => i !== index) || []
    }));
  };

  const handleAddExperience = () => {
    // This will be handled by the ExperienceInput component
  };

  const handleAddAchievement = () => {
    // This will be handled by the AchievementInput component
  };

  const handleRemoveAchievement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      achievements: prev.achievements?.filter((_, i) => i !== index) || []
    }));
  };

  const handleServiceChange = (serviceId: string) => {
    // This will be handled by the ServiceSelector component
  };

  const handleLanguageAdd = (language: string) => {
    setFormData(prev => ({
      ...prev,
      languages: [...(prev.languages || []), language]
    }));
  };

  const handleExperienceAdd = (experience: string) => {
    setFormData(prev => ({
      ...prev,
      experience
    }));
  };

  const handleAchievementAdd = (achievement: string) => {
    setFormData(prev => ({
      ...prev,
      achievements: [...(prev.achievements || []), achievement]
    }));
  };

  const handleServiceAdd = (serviceId: string) => {
    setFormData(prev => ({
      ...prev,
      services: [...(prev.services || []), serviceId]
    }));
  };

  const handleServiceRemove = (serviceId: string) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services?.filter(id => id !== serviceId) || []
    }));
  };

  if (loading) {
      return (
    <div className="min-h-screen bg-gray-50">
      <HelperHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <main className="py-10">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="px-4 py-8 sm:px-0">
            <div className="flex justify-center items-center h-64">
              <div className="text-lg text-gray-600">Loading profile...</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <HelperHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <main className="py-10">
          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div className="px-4 py-8 sm:px-0">
              <div className="flex justify-center items-center h-64">
                <div className="text-lg text-gray-600">Profile not found</div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <HelperHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      <main className="py-10">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="px-4 py-8 sm:px-0">
            <div className="bg-white shadow rounded-lg p-6">
              {showChangePassword ? (
                <ChangePassword onClose={() => setShowChangePassword(false)} />
              ) : !isEditing ? (
                <HelperProfileView
                  profile={profile}
                  availableServices={availableServices}
                  onEdit={() => setIsEditing(true)}
                  onRemoveAttachment={handleRemoveAttachment}
                />
              ) : (
                <HelperProfileEdit
                  formData={formData}
                  onInputChange={handleInputChange}
                  getFieldError={getFieldError}
                  avatarTimestamp={avatarTimestamp}
                  uploading={uploading}
                  availableServices={availableServices}
                  onCancel={() => setIsEditing(false)}
                  onSubmit={handleSubmit}
                  onAvatarUpload={(file) => handleFileUpload(file, 'avatar')}
                  onAttachmentUpload={(file) => handleFileUpload(file, 'attachment')}
                  onAttachmentRemove={handleRemoveAttachment}
                  onServiceAdd={handleServiceAdd}
                  onServiceRemove={handleServiceRemove}
                  onLanguageAdd={handleLanguageAdd}
                  onLanguageRemove={handleRemoveLanguage}
                  onExperienceAdd={handleExperienceAdd}
                  onAchievementAdd={handleAchievementAdd}
                  onAchievementRemove={handleRemoveAchievement}
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <HelperFooter />
    </div>
  );
} 