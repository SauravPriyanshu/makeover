import type { LookDetailResponse, LookItem, LookListResponse, LookSort } from '@makeover/shared';
import { PORTFOLIO_CATEGORIES } from '@makeover/shared';
import { LookModel } from '../models/index.js';

interface RawLookDoc {
  _id: unknown;
  slug: string;
  title: string;
  image?: string | null;
  beforeImage?: string | null;
  imageLabel: string;
  beforeLabel?: string | null;
  alt: string;
  beforeAlt?: string | null;
  aspect: 'portrait' | 'editorial' | 'landscape' | 'square';
  categories: string[];
  occasions: string[];
  style: string;
  finish: string;
  hair: string;
  note: string;
  hotspots: Array<{ id: string; x: number; y: number; label: string; text: string }>;
  featured: boolean;
  published: boolean;
  consentConfirmed: boolean;
  createdDate: string;
  isDummy?: boolean;
}

function toLookItem(doc: RawLookDoc): LookItem {
  return {
    id: doc.slug,
    slug: doc.slug,
    title: doc.title,
    image: doc.image ?? null,
    beforeImage: doc.beforeImage ?? null,
    imageLabel: doc.imageLabel,
    beforeLabel: doc.beforeLabel ?? null,
    alt: doc.alt,
    beforeAlt: doc.beforeAlt ?? null,
    aspect: doc.aspect,
    categories: doc.categories,
    occasions: doc.occasions,
    style: doc.style,
    finish: doc.finish,
    hair: doc.hair,
    note: doc.note,
    hotspots: doc.hotspots ?? [],
    featured: Boolean(doc.featured),
    published: Boolean(doc.published),
    consentConfirmed: Boolean(doc.consentConfirmed),
    createdAt: doc.createdDate,
    isDummy: Boolean(doc.isDummy),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listPublishedLooks(params: {
  category?: string;
  search?: string;
  sort?: LookSort;
  page?: number;
  pageSize?: number;
}): Promise<LookListResponse> {
  const category = params.category?.trim() || 'all';
  const search = params.search?.trim() || '';
  const sort: LookSort = params.sort ?? 'featured';
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize ?? 6));

  const baseFilter: Record<string, unknown> = {
    published: true,
    consentConfirmed: true,
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    baseFilter.$or = [
      { title: regex },
      { style: regex },
      { finish: regex },
      { hair: regex },
      { note: regex },
      { categories: regex },
      { occasions: regex },
    ];
  }

  const allSearchMatched = (await LookModel.find(baseFilter).lean()) as unknown as RawLookDoc[];

  const counts: Record<string, number> = { all: allSearchMatched.length };
  for (const cat of PORTFOLIO_CATEGORIES) {
    if (cat.slug === 'all') continue;
    counts[cat.slug] = allSearchMatched.filter((doc) => doc.categories.includes(cat.slug)).length;
  }

  const filtered =
    category === 'all'
      ? allSearchMatched
      : allSearchMatched.filter((doc) => doc.categories.includes(category));

  filtered.sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'newest') return b.createdDate.localeCompare(a.createdDate);
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.createdDate.localeCompare(a.createdDate);
  });

  const total = filtered.length;
  const end = page * pageSize;
  const items = filtered.slice(0, end).map(toLookItem);

  return {
    items,
    total,
    page,
    pageSize,
    hasMore: end < total,
    counts,
  };
}

export async function findPublishedLookBySlug(slug: string): Promise<LookDetailResponse | null> {
  const all = (await LookModel.find({ published: true, consentConfirmed: true }).lean()) as unknown as RawLookDoc[];

  all.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.createdDate.localeCompare(a.createdDate);
  });

  const idx = all.findIndex((doc) => doc.slug === slug);
  if (idx === -1) return null;
  const doc = all[idx];
  if (!doc) return null;

  const look = toLookItem(doc);
  const prevSlug = all[(idx - 1 + all.length) % all.length]?.slug ?? null;
  const nextSlug = all[(idx + 1) % all.length]?.slug ?? null;

  const related = all
    .filter(
      (item) =>
        item.slug !== look.slug &&
        (item.categories.some((c) => look.categories.includes(c)) || item.finish === look.finish),
    )
    .slice(0, 3)
    .map(toLookItem);

  return { look, related, prevSlug, nextSlug };
}
