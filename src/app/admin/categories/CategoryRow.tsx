'use client';
import { useRouter } from 'next/navigation';
import { Category } from './types';

interface Props {
  category: Category;
  onDelete: (categoryId: string) => void;
  onRestore: (categoryId: string) => void;
}

export default function CategoryRow({ category, onDelete, onRestore }: Props) {
  const router = useRouter();

  return (
    <tr key={category._id} className={category.isDeleted ? 'bg-red-50' : ''}>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">
          {category.name}
          {category.isDeleted && (
            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Deleted
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">{category.description || 'N/A'}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        {category.isDeleted ? (
          <button
            onClick={() => onRestore(category._id)}
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
          >
            Restore
          </button>
        ) : (
          <>
            <button
              onClick={() => router.push(`/admin/categories/${category._id}/edit`)}
              className="text-blue-600 hover:text-blue-900 mr-4"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(category._id)}
              className="text-red-600 hover:text-red-900"
            >
              Delete
            </button>
          </>
        )}
      </td>
    </tr>
  );
} 