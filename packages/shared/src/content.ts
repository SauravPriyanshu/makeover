import { z } from 'zod';

export const serviceCategorySlugSchema = z.enum([
  'bridal',
  'party',
  'editorial',
  'hair-draping',
  'academy',
]);

export type ServiceCategorySlug = z.infer<typeof serviceCategorySlugSchema>;

export const serviceItemSchema = z.object({
  slug: z.string(),
  category: serviceCategorySlugSchema,
  name: z.string(),
  summary: z.string(),
  includes: z.array(z.string()),
  priceFrom: z.number().int().positive().optional(),
  image: z.string().nullable(),
  imageLabel: z.string(),
  href: z.string(),
  order: z.number().int(),
  published: z.boolean(),
});

export type ServiceItem = z.infer<typeof serviceItemSchema>;

export const beforeAfterLookSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  occasion: z.string(),
  finish: z.string(),
  hair: z.string(),
  note: z.string(),
  beforeImage: z.string().nullable(),
  afterImage: z.string().nullable(),
  beforeLabel: z.string(),
  afterLabel: z.string(),
  beforeAlt: z.string(),
  afterAlt: z.string(),
});

export type BeforeAfterLook = z.infer<typeof beforeAfterLookSchema>;

export const journeyStepSchema = z.object({
  id: z.string(),
  stepNumber: z.string(),
  title: z.string(),
  subtitle: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  imageLabel: z.string(),
  alt: z.string(),
});

export type JourneyStep = z.infer<typeof journeyStepSchema>;

export const behindBeautyItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  caption: z.string(),
  image: z.string().nullable(),
  imageLabel: z.string(),
  alt: z.string(),
  aspect: z.enum(['portrait', 'editorial', 'landscape', 'square']),
  arched: z.boolean().default(false),
});

export type BehindBeautyItem = z.infer<typeof behindBeautyItemSchema>;

export const testimonialItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  occasion: z.string(),
  quote: z.string(),
  image: z.string().nullable(),
  imageLabel: z.string(),
  consentConfirmed: z.boolean(),
  published: z.boolean(),
  isDummy: z.boolean().default(true),
});

export type TestimonialItem = z.infer<typeof testimonialItemSchema>;

export const homeContentSchema = z.object({
  hero: z.object({
    eyebrow: z.string(),
    headline: z.string(),
    lead: z.string(),
    primaryCta: z.object({ label: z.string(), href: z.string() }),
    secondaryCta: z.object({ label: z.string(), href: z.string() }),
    image: z.string().nullable(),
    imageLabel: z.string(),
    imageAlt: z.string(),
    captionTitle: z.string(),
    captionBody: z.string(),
    pillars: z.array(z.string()),
  }),
  services: z.array(serviceItemSchema),
  beforeAfterLooks: z.array(beforeAfterLookSchema),
  journeySteps: z.array(journeyStepSchema),
  behindBeauty: z.array(behindBeautyItemSchema),
  testimonials: z.array(testimonialItemSchema),
  bookingBand: z.object({
    eyebrow: z.string(),
    headline: z.string(),
    body: z.string(),
    primaryCta: z.object({ label: z.string(), href: z.string() }),
    whatsappLabel: z.string(),
    whatsappMessage: z.string(),
    note: z.string(),
  }),
});

export type HomeContent = z.infer<typeof homeContentSchema>;
