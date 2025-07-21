'use client';

import { Service } from './types';

interface ServiceSelectorProps {
  services: string[];
  availableServices: Service[];
  onServiceAdd: (serviceId: string) => void;
  onServiceRemove: (serviceId: string) => void;
  error?: string;
}

export default function ServiceSelector({
  services,
  availableServices,
  onServiceAdd,
  onServiceRemove,
  error
}: ServiceSelectorProps) {
  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedServiceId = e.target.value;
    if (selectedServiceId && !services.includes(selectedServiceId)) {
      onServiceAdd(selectedServiceId);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Services</h3>
      
      <div className="flex gap-2">
        <select
          className="flex-1 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900"
          value=""
          onChange={handleServiceChange}
        >
          <option value="">Select a service</option>
          {availableServices && availableServices.length > 0 ? (
            availableServices
              .filter(service => !services.includes(service._id))
              .map(service => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))
          ) : (
            <option value="" disabled>No services available</option>
          )}
        </select>
      </div>

      {services && services.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Selected Services:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map(serviceId => {
              const service = availableServices.find(s => s._id === serviceId);
              if (!service) return null;
              
              return (
                <div key={serviceId} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  <span className="text-sm text-gray-900">{service.name}</span>
                  <button
                    type="button"
                    onClick={() => onServiceRemove(serviceId)}
                    className="ml-2 text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
} 