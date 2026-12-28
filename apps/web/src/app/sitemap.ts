import type { MetadataRoute } from 'next';
import { getAllPublishedLooks } from '@/lib/data';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

const STATIC_ROUTES = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1 },
  { path: '/bridal', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/party', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/editorial', changeFrequency: 'monthly' as const, priority: 0.8 },
  { path: '/academy', changeFrequency: 'weekly' as const, priority: 0.85 },
  { path: '/portfolio', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/find-your-look', changeFrequency: 'monthly' as const, priority: 0.75 },
  { path: '/about', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.9 },
  { path: '/saved', changeFrequency: 'monthly' as const, priority: 0.3 },
  { path: '/privacy', changeFrequency: 'yearly' as const, priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  let lookEntries: MetadataRoute.Sitemap = [];
  try {
    const looks = await getAllPublishedLooks();
    lookEntries = looks.map((look) => ({
      url: `${SITE_URL}/portfolio/${look.slug}`,
      lastModified: new Date(look.createdAt || Date.now()),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));
  } catch {
    // Allow build to succeed when live API isn't reachable during build time.
  }

  return [...staticEntries, ...lookEntries];
}
