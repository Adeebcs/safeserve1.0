'use client';

interface Props {
  isVerified: boolean;
  onToggle: () => void;
}

export default function HelperVerifyButton({ isVerified, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`px-4 py-2 rounded-md text-sm font-medium ml-2 ${
        isVerified
          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          : 'bg-green-100 text-green-800 hover:bg-green-200'
      }`}
    >
      {isVerified ? 'Unverify Helper' : 'Verify Helper'}
    </button>
  );
} 