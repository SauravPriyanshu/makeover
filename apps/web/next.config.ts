import type { NextConfig } from 'next';

const apiUrl = process.env.API_URL ?? 'http://127.0.0.1:4000';
const extraDevOrigins = (process.env.DEV_ORIGINS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@makeover/shared'],
  // Allow dev-mode hydration & HMR when opening the site on a phone (LAN IP, 127.0.0.1, or tunnel URLs).
  // Has zero effect in production builds.
  allowedDevOrigins: [
    '127.0.0.1',
    '192.168.1.8',
    '192.168.*.*',
    '10.*.*.*',
    '*.local',
    '*.trycloudflare.com',
    '*.ngrok-free.app',
    '*.ngrok-free.dev',
    '*.ngrok.app',
    '*.lhr.life',
    ...extraDevOrigins,
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async rewrites() {
    // Use afterFiles so any future local Next.js handlers keep priority over the Express proxy.
    // Internal webhook routes live under /internal/* to avoid colliding with /api/*.
    return {
      afterFiles: [
        {
          source: '/api/:path*',
          destination: `${apiUrl}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
