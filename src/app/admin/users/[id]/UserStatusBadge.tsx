'use client';

export default function UserStatusBadge({ isBlocked }: { isBlocked: boolean }) {
  return (
    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
      isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
    }`}>
      {isBlocked ? 'Blocked' : 'Active'}
    </span>
  );
} 