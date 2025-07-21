'use client';

interface Props {
  isBlocked: boolean;
  onToggle: () => void;
}

export default function HelperBlockButton({ isBlocked, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`px-4 py-2 rounded-md text-sm font-medium ${
        isBlocked
          ? 'bg-green-100 text-green-800 hover:bg-green-200'
          : 'bg-red-100 text-red-800 hover:bg-red-200'
      }`}
    >
      {isBlocked ? 'Unblock Helper' : 'Block Helper'}
    </button>
  );
} 