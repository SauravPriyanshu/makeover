import type { StudioSettings } from '@makeover/shared';

/**
 * Single source of truth for studio brand & contact details, plus navigation items.
 *
 * NOTE: Milestone 1 returns clearly marked typed placeholder data.
 * In the API milestone, these functions will fetch from Express without changing any component.
 */

export const PLACEHOLDER_SETTINGS: StudioSettings = {
  brand: 'Aanya Rao Makeup Studio',
  tagline: 'Calm, skin-first artistry for weddings, celebrations, editorial shoots, and students.',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  instagramHandle: '@aanyarao.studio',
  instagramUrl: 'https://instagram.com/aanyarao.studio',
  email: 'hello@aanyaraostudio.example',
  city: 'Bengaluru',
  areas: ['Indiranagar', 'Koramangala', 'Sadashivanagar', 'Whitefield', 'Destination weddings'],
  hours: 'Tue–Sun, 9:00 AM – 7:00 PM IST (by appointment)',
  isPlaceholder: true,
};

export interface NavServiceItem {
  label: string;
  href: string;
  description: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export const SERVICE_NAV_ITEMS: readonly NavServiceItem[] = [
  {
    label: 'Bridal',
    href: '/bridal',
    description: 'Engagement, haldi, mehendi, sangeet, bridal, reception & pre-wedding.',
  },
  {
    label: 'Party & makeover',
    href: '/party',
    description: 'Party glam, personal makeovers, hairstyling, saree draping & groups.',
  },
  {
    label: 'Editorial & fashion',
    href: '/editorial',
    description: 'Campaigns, fashion, celebrity, stage & commercial shoots.',
  },
  {
    label: 'Academy',
    href: '/academy',
    description: 'Hands-on courses, syllabus, batches & student mentorship.',
  },
] as const;

export const PRIMARY_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Find your look', href: '/find-your-look' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export async function getStudioSettings(): Promise<StudioSettings> {
  return PLACEHOLDER_SETTINGS;
}

export function getServiceNavItems(): readonly NavServiceItem[] {
  return SERVICE_NAV_ITEMS;
}

export function getPrimaryNavLinks(): readonly NavLinkItem[] {
  return PRIMARY_NAV_LINKS;
}
