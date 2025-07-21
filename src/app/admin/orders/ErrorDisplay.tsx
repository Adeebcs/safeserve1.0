'use client';

interface Props {
  error: string | null;
}

export default function ErrorDisplay({ error }: Props) {
  if (!error) return null;
  
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-red-500">{error}</div>
    </div>
  );
} 