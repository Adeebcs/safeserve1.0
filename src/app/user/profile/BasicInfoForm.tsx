'use client';

interface BasicInfoFormProps {
  formData: {
    name: string;
    dob: string;
    gender: string;
  };
  errors: Record<string, string>;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export default function BasicInfoForm({ formData, errors, onInputChange }: BasicInfoFormProps) {
  const getFieldError = (fieldName: string) => {
    return errors[fieldName];
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-black">Basic Information</h3>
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
  );
} 