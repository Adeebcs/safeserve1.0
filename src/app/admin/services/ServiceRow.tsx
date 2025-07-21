'use client';
import { useRouter } from 'next/navigation';
import { Service } from './types';
import StatusBadge from './StatusBadge';

interface Props {
  service: Service;
  onEdit: (id: string) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
}

export default function ServiceRow({ service, onEdit, onToggleActive }: Props) {
  return (
    <tr key={service._id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">{service.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{service.category?.name || 'N/A'}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">₹{service.price}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{service.unit}</td>
      <td className="px-6 py-4 whitespace-nowrap">
        <StatusBadge isActive={service.isActive} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <button
          onClick={() => onEdit(service._id)}
          className="text-blue-600 hover:text-blue-900 mr-4"
        >
          Edit
        </button>
        <button
          onClick={() => onToggleActive(service._id, !service.isActive)}
          className={service.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}
        >
          {service.isActive ? 'Deactivate' : 'Activate'}
        </button>
      </td>
    </tr>
  );
} 