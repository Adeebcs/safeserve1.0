'use client';
import { Offer } from './types';
import OfferRow from './OfferRow';

interface Props {
  offers: Offer[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function OfferTable({ offers, onEdit, onDelete }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Discount</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {offers.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-4 text-center text-black">
                No offers found
              </td>
            </tr>
          ) : (
            offers.map((offer) => (
              <OfferRow
                key={offer._id}
                offer={offer}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
} 