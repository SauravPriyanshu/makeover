import { NextResponse } from 'next/server';

/* eslint-disable no-restricted-syntax */
export function GET() {
  const manifest = {
    name: 'Studio Admin — Amrita Gupta Makeover Studio',
    short_name: 'Studio Admin',
    description: 'Private admin app for managing photos, enquiries, prices, and classes.',
    start_url: '/admin',
    scope: '/admin',
    display: 'standalone',
    background_color: '#F8F1EA',
    theme_color: '#49372F',
    icons: [
      {
        src: '/admin/icon-192',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/admin/icon-512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };

  return NextResponse.json(manifest, {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
/* eslint-enable no-restricted-syntax */
