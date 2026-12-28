import { z } from 'zod';

export const lookAspectSchema = z.enum(['portrait', 'editorial', 'landscape', 'square']);
export type LookAspect = z.infer<typeof lookAspectSchema>;

export const lookHotspotSchema = z.object({
  id: z.string(),
  /** Percent horizontal position (0–100) */
  x: z.number().min(0).max(100),
  /** Percent vertical position (0–100) */
  y: z.number().min(0).max(100),
  label: z.string().min(1),
  text: z.string().min(1),
});
export type LookHotspot = z.infer<typeof lookHotspotSchema>;

export const lookItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  image: z.string().nullable(),
  beforeImage: z.string().nullable(),
  imageLabel: z.string(),
  beforeLabel: z.string().nullable(),
  alt: z.string(),
  beforeAlt: z.string().nullable(),
  aspect: lookAspectSchema,
  categories: z.array(z.string()).min(1),
  occasions: z.array(z.string()).min(1),
  style: z.string(),
  finish: z.string(),
  hair: z.string(),
  note: z.string(),
  hotspots: z.array(lookHotspotSchema),
  featured: z.boolean(),
  published: z.boolean(),
  consentConfirmed: z.boolean(),
  createdAt: z.string(),
  isDummy: z.boolean().default(true),
});
export type LookItem = z.infer<typeof lookItemSchema>;

export const lookSortSchema = z.enum(['featured', 'newest', 'title']);
export type LookSort = z.infer<typeof lookSortSchema>;

export interface LookQueryParams {
  category?: string;
  search?: string;
  sort?: LookSort;
  page?: number;
  pageSize?: number;
}

export interface LookListResponse {
  items: LookItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  /** Category counts keyed by category slug, plus 'all' */
  counts: Record<string, number>;
}

export interface LookDetailResponse {
  look: LookItem;
  related: LookItem[];
  prevSlug: string | null;
  nextSlug: string | null;
}

export const PORTFOLIO_CATEGORIES = [
  { slug: 'all', label: 'All looks' },
  { slug: 'bridal', label: 'Bridal' },
  { slug: 'engagement', label: 'Engagement' },
  { slug: 'reception', label: 'Reception' },
  { slug: 'haldi', label: 'Haldi' },
  { slug: 'mehendi', label: 'Mehendi' },
  { slug: 'sangeet', label: 'Sangeet' },
  { slug: 'party', label: 'Party' },
  { slug: 'editorial', label: 'Editorial' },
] as const;
