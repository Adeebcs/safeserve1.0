'use client';

import AddressForm from './AddressForm';

interface ContactInfoFormProps {
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  phoneNumber: string;
  errors: Record<string, string>;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export default function ContactInfoForm({ address, phoneNumber, errors, onInputChange }: ContactInfoFormProps) {
  const getFieldError = (fieldName: string) => {
    return errors[fieldName];
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-black">Contact Information</h3>
      
      <div className="space-y-4">
        <AddressForm 
          address={address} 
          errors={errors} 
          onInputChange={onInputChange} 
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Phone Number</label>
        <input
          type="text"
          name="phoneNumber"
          value={phoneNumber || ''}
          onChange={onInputChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-gray-900"
        />
        {getFieldError('phone') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('phone')}</p>
        )}
      </div>
    </div>
  );
} 