'use client';
import { ReactNode } from 'react';

export default function OrderGridLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {children}
    </div>
  );
} 