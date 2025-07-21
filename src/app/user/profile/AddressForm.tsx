'use client';

interface AddressFormProps {
  address: {
    houseFlatName: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  errors: Record<string, string>;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export default function AddressForm({ address, errors, onInputChange }: AddressFormProps) {
  const getFieldError = (fieldName: string) => {
    return errors[fieldName];
  };

  return (
    <div className="space-y-4">
      <h4 className="text-md font-medium text-black">Address</h4>
      <div>
        <label className="block text-sm font-medium text-gray-700">House/Flat Name</label>
        <input
          type="text"
          name="address.houseFlatName"
          value={address.houseFlatName || ''}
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
          value={address.locality || ''}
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
          value={address.city || ''}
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
          value={address.state || ''}
          onChange={onInputChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-gray-900"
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
          value={address.pincode || ''}
          onChange={onInputChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-gray-900"
        />
        {getFieldError('address') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
        )}
      </div>
    </div>
  );
} 