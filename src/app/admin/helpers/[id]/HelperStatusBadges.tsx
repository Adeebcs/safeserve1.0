'use client';

export default function HelperStatusBadges({ isBlocked, isVerified }: { isBlocked: boolean; isVerified: boolean }) {
  return (
    <>
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full mr-2 ${
        isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
      }`}>
        {isBlocked ? 'Blocked' : 'Active'}
      </span>
      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
        isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
      }`}>
        {isVerified ? 'Verified' : 'Pending'}
      </span>
    </>
  );
} 