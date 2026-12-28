import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Studio Admin',
  description: 'Private studio management panel.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ivory text-espresso">{children}</div>;
}
