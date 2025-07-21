'use client';
import { Category } from './types';
import CategoryRow from './CategoryRow';

interface Props {
  categories: Category[];
  searchTerm: string;
  onDelete: (categoryId: string) => void;
  onRestore: (categoryId: string) => void;
}

export default function CategoryTable({ categories, searchTerm, onDelete, onRestore }: Props) {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Description
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {categories.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                {searchTerm ? 'No categories found matching your search' : 'No categories found'}
              </td>
            </tr>
          ) : (
            categories.map((category) => (
              <CategoryRow
                key={category._id}
                category={category}
                onDelete={onDelete}
                onRestore={onRestore}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
} 