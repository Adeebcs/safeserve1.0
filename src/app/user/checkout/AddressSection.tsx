'use client';

import { Address } from './types';

interface AddressSectionProps {
  addresses: Address[];
  selectedAddressId: string | null;
  showNewAddressForm: boolean;
  newAddress: Omit<Address, '_id' | 'isDefault'>;
  onAddressSelect: (addressId: string) => void;
  onShowNewAddressForm: () => void;
  onNewAddressChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveNewAddress: () => void;
  onCancelNewAddress: () => void;
}

export default function AddressSection({
  addresses,
  selectedAddressId,
  showNewAddressForm,
  newAddress,
  onAddressSelect,
  onShowNewAddressForm,
  onNewAddressChange,
  onSaveNewAddress,
  onCancelNewAddress
}: AddressSectionProps) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-black mb-4">Delivery Address</h2>
      
      {!showNewAddressForm && (
        <div className="space-y-4">
          {addresses.length > 0 && (
            <div className="space-y-4">
              {addresses.map((address) => (
                <div
                  key={address._id}
                  className={`border rounded-lg p-4 cursor-pointer ${
                    selectedAddressId === address._id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200'
                  }`}
                  onClick={() => onAddressSelect(address._id)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-black">{address.street}</p>
                      <p className="text-sm text-black">
                        {address.city}, {address.state} - {address.pincode}
                      </p>
                      <p className="text-sm text-black">
                        Phone: {address.phoneNumber}
                      </p>
                    </div>
                    {address.isDefault && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Default
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={onShowNewAddressForm}
            className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
          >
            Add New Address
          </button>
        </div>
      )}

      {showNewAddressForm && (
        <div className="space-y-4">
          <div>
            <label htmlFor="street" className="block text-sm font-medium text-black">
              Street Address
            </label>
            <input
              type="text"
              id="street"
              name="street"
              value={newAddress.street}
              onChange={onNewAddressChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-black">
                City
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={newAddress.city}
                onChange={onNewAddressChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                required
              />
            </div>
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-black">
                State
              </label>
              <input
                type="text"
                id="state"
                name="state"
                value={newAddress.state}
                onChange={onNewAddressChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="pincode" className="block text-sm font-medium text-black">
                Pincode
              </label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                value={newAddress.pincode}
                onChange={onNewAddressChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                required
              />
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-black">
                Phone Number
              </label>
              <input
                type="text"
                id="phoneNumber"
                name="phoneNumber"
                value={newAddress.phoneNumber}
                onChange={onNewAddressChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-black"
                required
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onCancelNewAddress}
              className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-black bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSaveNewAddress}
              className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Save Address
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 