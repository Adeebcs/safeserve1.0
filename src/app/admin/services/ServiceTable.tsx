'use client';
import { Service } from './types';
import ServiceRow from './ServiceRow';

interface Props {
  services: Service[];
  onEdit: (id: string) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
}

export default function ServiceTable({ services, onEdit, onToggleActive }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Category</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Price</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Unit</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {services.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-4 text-center text-black">
                No services found
              </td>
            </tr>
          ) : (
            services.map((service) => (
              <ServiceRow
                key={service._id}
                service={service}
                onEdit={onEdit}
                onToggleActive={onToggleActive}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
} 