'use client';
import { ReactNode } from 'react';

interface Props {
  title: string;
  children: ReactNode;
  className?: string;
}

export default function OrderInfoCard({ title, children, className = '' }: Props) {
  return (
    <div className={`bg-white rounded-lg shadow p-6 ${className}`}>
      <h2 className="text-lg font-semibold text-black mb-4">{title}</h2>
      {children}
    </div>
  );
} 