'use client';
import { Offer } from './types';
import StatusBadge from './StatusBadge';

interface Props {
  offer: Offer;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function OfferRow({ offer, onEdit, onDelete }: Props) {
  // Format the validity date to show valid_until
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <tr key={offer._id}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">{offer.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        {offer.discount_type === 'percentage' ? `${offer.discount_value}%` : `₹${offer.discount_value}`}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <StatusBadge isActive={true} /> {/* Assuming all offers are active for now */}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-black">
        <button
          onClick={() => onEdit(offer._id)}
          className="text-blue-600 hover:text-blue-900 mr-4"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(offer._id)}
          className="text-red-600 hover:text-red-900"
        >
          Delete
        </button>
      </td>
    </tr>
  );
} 