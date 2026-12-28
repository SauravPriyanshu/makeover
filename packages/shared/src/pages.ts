import { z } from 'zod';
import { lookItemSchema } from './looks.js';
import { testimonialItemSchema } from './content.js';

export const packageFeatureValueSchema = z.enum(['yes', 'no', 'optional']);
export type PackageFeatureValue = z.infer<typeof packageFeatureValueSchema>;

export const bridalPackageSchema = z.object({
  id: z.string(),
  serviceSlug: z.string(),
  name: z.enum(['Classic', 'Signature', 'Premium']),
  tagline: z.string(),
  /** Whole INR rupees, optional (marked dummy on preview) */
  priceFrom: z.number().int().positive().optional(),
  isDummyPrice: z.boolean().default(true),
  featured: z.boolean().default(false),
  features: z.array(
    z.object({
      label: z.string(),
      value: packageFeatureValueSchema,
    }),
  ),
});
export type BridalPackage = z.infer<typeof bridalPackageSchema>;

export const termItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
});
export type TermItem = z.infer<typeof termItemSchema>;

export interface BridalPageData {
  packages: BridalPackage[];
  looks: z.infer<typeof lookItemSchema>[];
  terms: TermItem[];
  occasions: string[];
}

export interface PartyOffering {
  slug: string;
  title: string;
  summary: string;
  includes: string[];
  image?: string | null;
  imageLabel: string;
  occasionParam: string;
}

export interface PartyPageData {
  offerings: PartyOffering[];
  looks: z.infer<typeof lookItemSchema>[];
}

export interface EditorialGalleryItem {
  id: string;
  title: string;
  category: 'Editorial' | 'Fashion' | 'Celebrity' | 'Stage';
  caption: string;
  image: string | null;
  imageLabel: string;
  alt: string;
  aspect: 'portrait' | 'editorial' | 'landscape';
}

export interface EditorialCredit {
  id: string;
  role: string;
  name: string;
  project: string;
}

export interface EditorialPageData {
  pillars: Array<{
    slug: string;
    title: string;
    description: string;
  }>;
  gallery: EditorialGalleryItem[];
  credits: EditorialCredit[];
}

export interface AcademySyllabusModule {
  id: string;
  title: string;
  summary: string;
  topics: string[];
}

export interface AcademyBatch {
  id: string;
  startDate: string;
  seats: number;
  schedule: string;
}

export interface AcademyCourseDetail {
  slug: string;
  title: string;
  level: string;
  duration: string;
  fee: number;
  isDummyPrice: boolean;
  summary: string;
  highlights: string[];
  batches: AcademyBatch[];
}

export interface AcademyStudentWork {
  id: string;
  title: string;
  caption: string;
  image: string | null;
  imageLabel: string;
  alt: string;
}

export interface AcademyPageData {
  courses: AcademyCourseDetail[];
  syllabus: AcademySyllabusModule[];
  studentWork: AcademyStudentWork[];
}

export interface AboutPageData {
  story: string[];
  training: Array<{ period: string; title: string; detail: string }>;
  principles: Array<{ title: string; body: string }>;
  behindTheChair: Array<{
    id: string;
    label: string;
    caption: string;
    image?: string | null;
    aspect: 'portrait' | 'editorial' | 'landscape' | 'square';
    arched?: boolean;
  }>;
  testimonials: z.infer<typeof testimonialItemSchema>[];
}
