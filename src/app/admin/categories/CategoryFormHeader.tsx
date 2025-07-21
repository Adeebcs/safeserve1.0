'use client';
import { useRouter } from 'next/navigation';

interface Props {
  title: string;
}

export default function CategoryFormHeader({ title }: Props) {
  const router = useRouter();
  
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <button
        onClick={() => router.push('/admin/categories')}
        className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
      >
        Back to Categories
      </button>
    </div>
  );
} 