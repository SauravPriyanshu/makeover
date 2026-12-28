import type {
  AboutPageData,
  AcademyPageData,
  BeforeAfterLook,
  BehindBeautyItem,
  BridalPageData,
  CourseOption,
  EditorialPageData,
  EnquiryFormValues,
  EnquirySubmitResult,
  FaqItem,
  HomeContent,
  JourneyStep,
  LookDetailResponse,
  LookItem,
  LookListResponse,
  LookQueryParams,
  PackageOption,
  PartyPageData,
  ServiceItem,
  StudioSettings,
  TestimonialItem,
} from '@makeover/shared';
import {
  enquiryFormSchema,
  formatEnquiryWhatsAppMessage,
  PORTFOLIO_CATEGORIES,
} from '@makeover/shared';

/**
 * Single source of truth for studio brand & contact details, navigation, and page content.
 *
 * When NEXT_PUBLIC_DATA_SOURCE === 'api':
 * - Server components fetch from process.env.API_URL (internal Express URL).
 * - Browser code fetches via same-origin /api/* rewrites to Express.
 * When NEXT_PUBLIC_DATA_SOURCE is unset or 'mock':
 * - Returns clearly marked typed dummy data for offline previews/UI tests.
 * Zero component files change between mock and live API modes.
 */

function isApiMode(): boolean {
  return process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
}

function getApiBase(): string {
  if (typeof window !== 'undefined') return '';
  return process.env.API_URL ?? 'http://127.0.0.1:4000';
}

async function fetchApiJson<T>(path: string): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    // Cached briefly for instant page switches; admin edits purge immediately via /internal/revalidate.
    next: { revalidate: 30 },
  });
  if (!res.ok) {
    throw new Error(`API request failed (${res.status}) for ${path}`);
  }
  return (await res.json()) as T;
}

export const PLACEHOLDER_SETTINGS: StudioSettings = {
  brand: 'Amrita Gupta Makeover Studio',
  tagline: 'Calm, skin-first artistry for weddings, celebrations, editorial shoots, and students.',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  instagramHandle: '@amritagupta.studio',
  instagramUrl: 'https://instagram.com/amritagupta.studio',
  email: 'hello@amritaguptastudio.example',
  city: 'Surat',
  areas: ['Adajan', 'Vesu', 'City Light', 'Piplod', 'Athwa', 'Destination weddings'],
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

/**
 * DUMMY DATA — covers all 19 studio services from the product brief.
 * Replace via Express API before production launch.
 */
const DUMMY_SERVICES: ServiceItem[] = [
  {
    slug: 'bridal',
    category: 'bridal',
    name: 'Bridal makeup',
    summary: 'Balanced, long-wear bridal looks tailored to your outfit, jewellery, and lighting.',
    includes: ['Skin prep & priming', 'HD or airbrush base', 'Hairstyling', 'Saree or dupatta draping', 'Lashes'],
    image: null,
    imageLabel: 'Bridal portrait',
    href: '/bridal',
    order: 1,
    published: true,
  },
  {
    slug: 'engagement',
    category: 'bridal',
    name: 'Engagement',
    summary: 'Soft romantic radiance designed to photograph cleanly in daylight and evening warmth.',
    includes: ['Skin prep', 'Soft glam or luminous finish', 'Hairstyling', 'Draping'],
    image: null,
    imageLabel: 'Engagement look',
    href: '/bridal#occasions',
    order: 2,
    published: true,
  },
  {
    slug: 'reception',
    category: 'bridal',
    name: 'Reception',
    summary: 'Elevated evening definition with sculpted warmth and flash-ready complexion work.',
    includes: ['Skin prep', 'Long-wear evening base', 'Defined eyes', 'Hairstyling & draping'],
    image: null,
    imageLabel: 'Reception evening look',
    href: '/bridal#occasions',
    order: 3,
    published: true,
  },
  {
    slug: 'haldi',
    category: 'bridal',
    name: 'Haldi',
    summary: 'Fresh, breathable skin with sheer coverage built to stay composed outdoors.',
    includes: ['Hydrating prep', 'Water-resistant sheer base', 'Fresh minimal hair'],
    image: null,
    imageLabel: 'Haldi morning look',
    href: '/bridal#occasions',
    order: 4,
    published: true,
  },
  {
    slug: 'mehendi',
    category: 'bridal',
    name: 'Mehendi',
    summary: 'Playful daytime polish that stays light on the skin through hours of celebration.',
    includes: ['Skin prep', 'Soft sunlit base', 'Breezy braided or open styling'],
    image: null,
    imageLabel: 'Mehendi look',
    href: '/bridal#occasions',
    order: 5,
    published: true,
  },
  {
    slug: 'sangeet',
    category: 'bridal',
    name: 'Sangeet',
    summary: 'Dance-proof glamour with expressive eyes, balanced shimmer, and secure hair.',
    includes: ['Long-wear setting', 'Dimensional eye look', 'Sweat-resistant finish', 'Hairstyling'],
    image: null,
    imageLabel: 'Sangeet look',
    href: '/bridal#occasions',
    order: 6,
    published: true,
  },
  {
    slug: 'pre-wedding',
    category: 'bridal',
    name: 'Pre-wedding',
    summary: 'Camera-friendly looks calibrated for outdoor shoots, movement, and outfit changes.',
    includes: ['Two-look guidance', 'Natural light finish', 'Touch-up tips'],
    image: null,
    imageLabel: 'Pre-wedding shoot',
    href: '/bridal#occasions',
    order: 7,
    published: true,
  },
  {
    slug: 'hd',
    category: 'bridal',
    name: 'HD makeup',
    summary: 'Micro-refined brush and sponge work that stays undetectable in close-up photography.',
    includes: ['Targeted concealing', 'Seamless satin-skin finish', 'Flashback-free setting'],
    image: null,
    imageLabel: 'HD finish portrait',
    href: '/bridal',
    order: 8,
    published: true,
  },
  {
    slug: 'airbrush',
    category: 'bridal',
    name: 'Airbrush makeup',
    summary: 'Ultra-fine misted application for weightless, humidity-resistant bridal coverage.',
    includes: ['Silicone-based fine mist', 'Even tone veil', 'All-day wear prep'],
    image: null,
    imageLabel: 'Airbrush finish',
    href: '/bridal',
    order: 9,
    published: true,
  },
  {
    slug: 'party',
    category: 'party',
    name: 'Party makeup',
    summary: 'Polished, effortless looks for wedding guests, cocktail evenings, and family events.',
    includes: ['Skin prep', 'Custom finish', 'Hairstyling add-on', 'Group bookings welcome'],
    image: null,
    imageLabel: 'Party glam portrait',
    href: '/party',
    order: 10,
    published: true,
  },
  {
    slug: 'personal-makeover',
    category: 'party',
    name: 'Personal makeover',
    summary: 'Confidence-first transformations for portraits, milestones, and festive gatherings.',
    includes: ['Shade matching', 'Natural enhancement', 'Quick everyday wear notes'],
    image: null,
    imageLabel: 'Personal makeover',
    href: '/party',
    order: 11,
    published: true,
  },
  {
    slug: 'editorial',
    category: 'editorial',
    name: 'Editorial',
    summary: 'Clean, expressive artistry built for magazines, lookbooks, and creative direction.',
    includes: ['Moodboard alignment', 'On-set touch-ups', 'Lighting-aware textures'],
    image: null,
    imageLabel: 'Editorial frame',
    href: '/editorial',
    order: 12,
    published: true,
  },
  {
    slug: 'fashion',
    category: 'editorial',
    name: 'Fashion',
    summary: 'Runway and campaign beauty supporting silhouettes, fabrics, and brand storytelling.',
    includes: ['Designer brief review', 'Fast changeovers', 'Full-day call sheet'],
    image: null,
    imageLabel: 'Fashion campaign',
    href: '/editorial',
    order: 13,
    published: true,
  },
  {
    slug: 'celebrity',
    category: 'editorial',
    name: 'Celebrity',
    summary: 'Discreet, red-carpet-ready glam with calm turnaround and camera-proof finishes.',
    includes: ['Private prep setup', 'Press & flash testing', 'Touch-up kit'],
    image: null,
    imageLabel: 'Red carpet look',
    href: '/editorial',
    order: 14,
    published: true,
  },
  {
    slug: 'stage',
    category: 'editorial',
    name: 'Stage',
    summary: 'High-impact definition calibrated for distance, spotlights, and live performance.',
    includes: ['Strong contrast mapping', 'Long-hold setting', 'Performance durability'],
    image: null,
    imageLabel: 'Stage makeup',
    href: '/editorial',
    order: 15,
    published: true,
  },
  {
    slug: 'hairstyling',
    category: 'hair-draping',
    name: 'Hairstyling',
    summary: 'Classic buns, textured braids, soft waves, and floral placements built to hold.',
    includes: ['Face-framing balance', 'Hair prep & extensions pinning', 'Fresh flower placement'],
    image: null,
    imageLabel: 'Bridal hairstyling',
    href: '/party',
    order: 16,
    published: true,
  },
  {
    slug: 'saree-draping',
    category: 'hair-draping',
    name: 'Saree draping',
    summary: 'Crisp Kanjeevaram, organza, and bridal veil pleats pinned cleanly for easy movement.',
    includes: ['Pre-pleating option', 'Secure invisible pinning', 'Jewellery alignment'],
    image: null,
    imageLabel: 'Saree draping detail',
    href: '/party',
    order: 17,
    published: true,
  },
  {
    slug: 'skin-prep',
    category: 'hair-draping',
    name: 'Skin prep',
    summary: 'Thoughtful hydration, soothing care, and texture balancing before every application.',
    includes: ['Skin-type assessment', 'Barrier-calm hydration', 'Targeted primers'],
    image: null,
    imageLabel: 'Skin prep ritual',
    href: '/about',
    order: 18,
    published: true,
  },
  {
    slug: 'classes',
    category: 'academy',
    name: 'Makeup classes',
    summary: 'Small-batch, hands-on workshops covering self-grooming and pro bridal foundations.',
    includes: ['Skin prep & undertones', 'Base, eyes & lips', 'Live practice & feedback'],
    image: null,
    imageLabel: 'Academy workshop',
    href: '/academy',
    order: 19,
    published: true,
  },
];

const DUMMY_BEFORE_AFTER: BeforeAfterLook[] = [
  {
    id: 'ba-bridal-rose',
    slug: 'soft-rose-kanjeevaram-bride',
    title: 'Soft rose Kanjeevaram',
    occasion: 'Bridal',
    finish: 'Luminous HD',
    hair: 'Classic low bun',
    note: 'Kept freckles softly visible while lifting warmth around the eyes and cheeks to pair with temple gold.',
    beforeImage: '/images/before-bridal-1.png',
    afterImage: '/images/after-bridal-1.png',
    beforeLabel: 'Before · Bare prepped skin',
    afterLabel: 'After · Soft rose bridal finish',
    beforeAlt: 'Before placeholder for soft rose Kanjeevaram bridal transformation',
    afterAlt: 'After placeholder for soft rose Kanjeevaram bridal transformation',
  },
  {
    id: 'ba-reception-velvet',
    slug: 'espresso-velvet-reception',
    title: 'Espresso velvet reception',
    occasion: 'Reception',
    finish: 'Satin airbrush',
    hair: 'Sculpted waves',
    note: 'Smoked cocoa liner and neutral rose lips engineered for warm evening lighting and camera flash.',
    beforeImage: null,
    afterImage: null,
    beforeLabel: 'Before · Prepped canvas',
    afterLabel: 'After · Satin reception finish',
    beforeAlt: 'Before placeholder for espresso velvet reception look',
    afterAlt: 'After placeholder for espresso velvet reception look',
  },
  {
    id: 'ba-haldi-sunlit',
    slug: 'sunlit-dewy-haldi',
    title: 'Sunlit dewy haldi',
    occasion: 'Haldi',
    finish: 'Sheer breathable',
    hair: 'Half-up jasmine',
    note: 'Weightless skin tint with apricot cream blush so outdoor daylight reads fresh, never heavy.',
    beforeImage: null,
    afterImage: null,
    beforeLabel: 'Before · Hydrated morning skin',
    afterLabel: 'After · Sheer dewy haldi finish',
    beforeAlt: 'Before placeholder for sunlit dewy haldi look',
    afterAlt: 'After placeholder for sunlit dewy haldi look',
  },
];

const DUMMY_JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'beginning',
    stepNumber: '01',
    title: 'Beginning',
    subtitle: 'Understanding you first',
    description:
      'Every look begins with a calm conversation about your outfit, lighting, comfort level, and the features you love most.',
    image: '/images/about-artist.png',
    imageLabel: 'Consultation & mood notes',
    alt: 'Placeholder frame for consultation and look planning',
  },
  {
    id: 'artistry',
    stepNumber: '02',
    title: 'Artistry',
    subtitle: 'Skin prep & quiet precision',
    description:
      'Thoughtful hydration, undertone-true layers, and breathable textures applied unhurriedly so your makeup moves like skin.',
    image: '/images/finishing-detail.png',
    imageLabel: 'Brushwork & skin prep',
    alt: 'Placeholder frame for skin preparation and artistry process',
  },
  {
    id: 'transformation',
    stepNumber: '03',
    title: 'Transformation',
    subtitle: 'Hair, drape & harmony',
    description:
      'Hairstyling, flowers, saree pleats, and jewellery are balanced together in the mirror until nothing feels overdone.',
    image: '/images/hair-draping.png',
    imageLabel: 'Hair & drape balance',
    alt: 'Placeholder frame for hairstyling and saree draping finish',
  },
  {
    id: 'your-day',
    stepNumber: '04',
    title: 'Your day',
    subtitle: 'Stepping out feeling like you',
    description:
      'Built for real emotion, bright sunlight, late-night dancing, and photographs you will still love decades from now.',
    image: '/images/hero-bridal.png',
    imageLabel: 'Finished bridal portrait',
    alt: 'Placeholder frame for finished celebration portrait',
  },
];

const DUMMY_BEHIND_BEAUTY: BehindBeautyItem[] = [
  {
    id: 'bb-kit',
    title: 'Thoughtful skin-first kit',
    caption: 'Calm hydration and shade-flexible formulas chosen for Indian undertones and humidity.',
    image: '/images/studio-kit.png',
    imageLabel: 'Curated studio kit',
    alt: 'Placeholder frame for studio makeup kit flatlay',
    aspect: 'landscape',
    arched: false,
  },
  {
    id: 'bb-chair',
    title: 'Unhurried bridal mornings',
    caption: 'Quiet energy behind the chair so getting ready feels restorative instead of rushed.',
    image: '/images/studio-morning.png',
    imageLabel: 'Studio morning light',
    alt: 'Placeholder frame for calm studio morning scene',
    aspect: 'portrait',
    arched: true,
  },
  {
    id: 'bb-detail',
    title: 'Texture & close-up restraint',
    caption: 'Every blend checked in natural window light so portraits feel luminous up close.',
    image: '/images/finishing-detail.png',
    imageLabel: 'Finishing detail',
    alt: 'Placeholder frame for close-up brushwork detail',
    aspect: 'square',
    arched: false,
  },
];

/**
 * DUMMY TESTIMONIALS — clearly flagged `isDummy: true`.
 * Never publish dummy reviews to the live site.
 */
const DUMMY_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-placeholder-1',
    name: 'Placeholder bride story',
    occasion: 'Bridal · Sample copy',
    quote:
      'I wanted to look unmistakably like myself in my wedding photos. The prep felt calm from the first minute, and the finish held effortlessly past midnight.',
    image: null,
    imageLabel: 'Bride portrait (consent pending)',
    consentConfirmed: false,
    published: false,
    isDummy: true,
  },
  {
    id: 't-placeholder-2',
    name: 'Placeholder reception note',
    occasion: 'Reception · Sample copy',
    quote:
      'Every step from skin hydration to saree draping was so considered. Guests kept telling me my skin looked glowing rather than heavily made up.',
    image: null,
    imageLabel: 'Reception portrait (consent pending)',
    consentConfirmed: false,
    published: false,
    isDummy: true,
  },
  {
    id: 't-placeholder-3',
    name: 'Placeholder student note',
    occasion: 'Academy · Sample copy',
    quote:
      'The small batch meant I got direct feedback on undertones and blending every single day. I left feeling genuinely confident working on real clients.',
    image: null,
    imageLabel: 'Student work (consent pending)',
    consentConfirmed: false,
    published: false,
    isDummy: true,
  },
];

export const PLACEHOLDER_HOME_CONTENT: HomeContent = {
  hero: {
    eyebrow: 'Surat · Bridal, editorial & academy',
    headline: 'Beauty that feels like you.',
    lead: 'Calm, skin-first artistry for weddings, celebrations, editorial shoots, and hands-on classes.',
    primaryCta: { label: 'Book your date', href: '/contact' },
    secondaryCta: { label: 'Explore the looks', href: '/portfolio' },
    image: '/images/hero-bridal.png',
    imageLabel: 'Signature bridal portrait',
    imageAlt: 'Signature arched bridal portrait for Amrita Gupta Makeover Studio',
    captionTitle: 'Skin-first finish',
    captionBody: 'Breathable HD & airbrush artistry crafted for Indian undertones and long days.',
    pillars: ['Bridal & pre-wedding', 'Party, hair & draping', 'Editorial & academy'],
  },
  services: DUMMY_SERVICES,
  beforeAfterLooks: DUMMY_BEFORE_AFTER,
  journeySteps: DUMMY_JOURNEY_STEPS,
  behindBeauty: DUMMY_BEHIND_BEAUTY,
  testimonials: DUMMY_TESTIMONIALS,
  bookingBand: {
    eyebrow: 'Enquire for your date',
    headline: 'Let us plan a look that feels effortlessly yours.',
    body: 'Share your event date, venue, and preferred finish to check availability. Enquiries are personally reviewed—dates are confirmed only after a direct conversation.',
    primaryCta: { label: 'Book your date', href: '/contact' },
    whatsappLabel: 'Ask on WhatsApp',
    whatsappMessage:
      'Hello Amrita Gupta Makeover Studio, I would like to check availability for an upcoming date.',
    note: 'Response typically within 24 hours · Tue–Sun, IST',
  },
};

export async function getStudioSettings(): Promise<StudioSettings> {
  if (isApiMode()) {
    return fetchApiJson<StudioSettings>('/api/settings');
  }
  return PLACEHOLDER_SETTINGS;
}

export async function getHomeContent(): Promise<HomeContent> {
  return PLACEHOLDER_HOME_CONTENT;
}

export function getServiceNavItems(): readonly NavServiceItem[] {
  return SERVICE_NAV_ITEMS;
}

export function getPrimaryNavLinks(): readonly NavLinkItem[] {
  return PRIMARY_NAV_LINKS;
}

/**
 * DUMMY PORTFOLIO LOOKS — clearly marked placeholder records.
 * Replace via Express API (`GET /api/looks`, `GET /api/looks/:slug`) in the API milestone.
 * No remote stock photos are used; MediaFrame displays champagne placeholder frames until real photos arrive.
 */
const DUMMY_LOOKS: LookItem[] = [
  {
    id: 'look-01',
    slug: 'soft-rose-kanjeevaram-bride',
    title: 'Soft rose Kanjeevaram',
    image: '/images/look-soft-rose-kanjeevaram.png',
    beforeImage: null,
    imageLabel: 'Bridal · Soft rose Kanjeevaram',
    beforeLabel: 'Before · Bare prepped skin',
    alt: 'Placeholder frame for soft rose Kanjeevaram bridal look',
    beforeAlt: 'Before placeholder for soft rose Kanjeevaram bridal look',
    aspect: 'portrait',
    categories: ['bridal'],
    occasions: ['Bridal', 'Muhurtham'],
    style: 'Timeless classic',
    finish: 'Luminous HD',
    hair: 'Classic low bun',
    note: 'Kept natural skin texture softly visible while warming the cheeks and eyes in dusty rose and bronze to balance temple gold jewellery.',
    hotspots: [
      { id: 'h1', x: 52, y: 34, label: 'Soft kohl & bronze lid', text: 'Diffused espresso liner tightly smudged along the lash line for quiet definition.' },
      { id: 'h2', x: 40, y: 49, label: 'Skin-first HD base', text: 'Sheer layers built only where redness appears so daylight portraits stay breathable.' },
      { id: 'h3', x: 54, y: 62, label: 'Muted rose lip', text: 'Warm rose-brown satin finish designed to fade evenly over long ceremonies.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-11-18',
    isDummy: true,
  },
  {
    id: 'look-02',
    slug: 'espresso-velvet-reception',
    title: 'Espresso velvet reception',
    image: '/images/look-espresso-reception.png',
    beforeImage: null,
    imageLabel: 'Reception · Espresso velvet',
    beforeLabel: 'Before · Prepped evening canvas',
    alt: 'Placeholder frame for espresso velvet reception look',
    beforeAlt: 'Before placeholder for espresso velvet reception look',
    aspect: 'editorial',
    categories: ['reception', 'bridal'],
    occasions: ['Reception'],
    style: 'Soft glam',
    finish: 'Satin airbrush',
    hair: 'Sculpted waves',
    note: 'Smoked cocoa eyes paired with champagne inner-corner light and neutral rose lips engineered for evening lamps and flash photography.',
    hotspots: [
      { id: 'h1', x: 48, y: 33, label: 'Velvet cocoa eye', text: 'Matte espresso blended outward with a sheer champagne sheen at the centre.' },
      { id: 'h2', x: 61, y: 47, label: 'Airbrush satin veil', text: 'Humidity-resistant micro-mist finish that prevents shine under stage lights.' },
      { id: 'h3', x: 49, y: 60, label: 'Neutral plum-rose lip', text: 'Long-wear lip stain softened with a subtle hydrating balm at the centre.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-11-12',
    isDummy: true,
  },
  {
    id: 'look-03',
    slug: 'sunlit-dewy-haldi',
    title: 'Sunlit dewy haldi',
    image: '/images/look-sunlit-haldi.png',
    beforeImage: null,
    imageLabel: 'Haldi · Sunlit dewy',
    beforeLabel: 'Before · Hydrated morning skin',
    alt: 'Placeholder frame for sunlit dewy haldi look',
    beforeAlt: 'Before placeholder for sunlit dewy haldi look',
    aspect: 'square',
    categories: ['haldi'],
    occasions: ['Haldi'],
    style: 'Fresh & minimal',
    finish: 'Sheer breathable',
    hair: 'Half-up jasmine',
    note: 'Featherlight skin tint, brushed-up brows, and apricot cream blush built to stay fresh through outdoor daylight and marigold petals.',
    hotspots: [
      { id: 'h1', x: 50, y: 29, label: 'Feathered brows', text: 'Lightly lifted clear gel holds shape without sharp drawn edges.' },
      { id: 'h2', x: 37, y: 50, label: 'Apricot cream blush', text: 'Tinted high across the apples for a natural sunlit warmth.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-11-05',
    isDummy: true,
  },
  {
    id: 'look-04',
    slug: 'ivory-organza-engagement',
    title: 'Ivory organza engagement',
    image: '/images/look-ivory-engagement.png',
    beforeImage: null,
    imageLabel: 'Engagement · Ivory organza',
    beforeLabel: null,
    alt: 'Placeholder frame for ivory organza engagement look',
    beforeAlt: null,
    aspect: 'portrait',
    categories: ['engagement'],
    occasions: ['Engagement'],
    style: 'Romantic minimal',
    finish: 'Dewy HD',
    hair: 'Loose low chignon',
    note: 'Soft petal blush, curled lashes without heavy volume, and a sheer mauve lip complementing pastel ivory embroidery.',
    hotspots: [
      { id: 'h1', x: 53, y: 36, label: 'Wispy individual lashes', text: 'Placed selectively at outer corners to lift the eye naturally.' },
      { id: 'h2', x: 47, y: 63, label: 'Petal gloss finish', text: 'Non-sticky tinted balm echoing the pastel saree border.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-10-28',
    isDummy: true,
  },
  {
    id: 'look-05',
    slug: 'sage-courtyard-mehendi',
    title: 'Sage courtyard mehendi',
    image: '/images/look-sage-mehendi.png',
    beforeImage: null,
    imageLabel: 'Mehendi · Sage courtyard',
    beforeLabel: null,
    alt: 'Placeholder frame for sage courtyard mehendi look',
    beforeAlt: null,
    aspect: 'portrait',
    categories: ['mehendi'],
    occasions: ['Mehendi'],
    style: 'Playful fresh',
    finish: 'Satin skin tint',
    hair: 'Textured floral braid',
    note: 'Terracotta cream cheeks and soft olive-gold lid shimmer designed for bright garden afternoons.',
    hotspots: [
      { id: 'h1', x: 46, y: 34, label: 'Soft gold wash', text: 'Finger-pressed shimmer across the lid for effortless daylight reflection.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-10-20',
    isDummy: true,
  },
  {
    id: 'look-06',
    slug: 'champagne-shimmer-sangeet',
    title: 'Champagne shimmer sangeet',
    image: '/images/look-champagne-sangeet.png',
    beforeImage: null,
    imageLabel: 'Sangeet · Champagne shimmer',
    beforeLabel: 'Before · Bare prepped skin',
    alt: 'Placeholder frame for champagne shimmer sangeet look',
    beforeAlt: 'Before placeholder for champagne shimmer sangeet look',
    aspect: 'editorial',
    categories: ['sangeet', 'party'],
    occasions: ['Sangeet', 'Cocktail'],
    style: 'Elevated glam',
    finish: 'Long-wear matte-satin',
    hair: 'High ponytail waves',
    note: 'Sweat-resistant evening base locked lightly around the T-zone with luminous champagne lids that catch dance-floor light.',
    hotspots: [
      { id: 'h1', x: 52, y: 35, label: 'Champagne foil lid', text: 'Pressed finely so shimmer reads liquid rather than glittery.' },
      { id: 'h2', x: 41, y: 51, label: 'Dance-proof setting', text: 'Targeted translucent lock keeps cheekbones dewy without transferring.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-10-14',
    isDummy: true,
  },
  {
    id: 'look-07',
    slug: 'heritage-sindoor-bridal',
    title: 'Heritage sindoor bridal',
    image: '/images/look-heritage-sindoor.png',
    beforeImage: null,
    imageLabel: 'Bridal · Heritage sindoor',
    beforeLabel: null,
    alt: 'Placeholder frame for heritage sindoor bridal look',
    beforeAlt: null,
    aspect: 'portrait',
    categories: ['bridal'],
    occasions: ['Bridal'],
    style: 'Traditional regal',
    finish: 'Velvet matte HD',
    hair: 'Classic gajra bun',
    note: 'Classic crimson lip paired with clean sculpted skin and a fine winged liner honoring traditional bridal silhouettes.',
    hotspots: [
      { id: 'h1', x: 51, y: 61, label: 'Classic crimson lip', text: 'Warm blue-red balance that brightens gold jewellery and vermilion tones.' },
      { id: 'h2', x: 46, y: 33, label: 'Precision gel wing', text: 'Fine tight-lined shape calibrated to open downturned eyes gently.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-10-02',
    isDummy: true,
  },
  {
    id: 'look-08',
    slug: 'quiet-linen-editorial',
    title: 'Quiet linen editorial',
    image: '/images/look-quiet-linen-editorial.png',
    beforeImage: null,
    imageLabel: 'Editorial · Quiet linen',
    beforeLabel: null,
    alt: 'Placeholder frame for quiet linen editorial campaign look',
    beforeAlt: null,
    aspect: 'editorial',
    categories: ['editorial'],
    occasions: ['Editorial'],
    style: 'Clean editorial',
    finish: 'Second-skin raw',
    hair: 'Slick low knot',
    note: 'Barely-there sculpting and balm-sheen cheekbones created for a monochrome resortwear lookbook.',
    hotspots: [
      { id: 'h1', x: 45, y: 45, label: 'Unpowdered skin highlight', text: 'Clear peptide balm tapped only along upper cheekbones for filmic texture.' },
    ],
    featured: true,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-09-25',
    isDummy: true,
  },
  {
    id: 'look-09',
    slug: 'candlelit-guest-makeover',
    title: 'Candlelit guest makeover',
    image: '/images/look-candlelit-party.png',
    beforeImage: null,
    imageLabel: 'Party · Candlelit guest',
    beforeLabel: null,
    alt: 'Placeholder frame for candlelit wedding guest party look',
    beforeAlt: null,
    aspect: 'square',
    categories: ['party'],
    occasions: ['Party', 'Reception'],
    style: 'Polished natural',
    finish: 'Soft radiant HD',
    hair: 'Bouncy blowout',
    note: 'Warm bronze wash across the eyes and neutral chai lips tailored for effortless family celebrations.',
    hotspots: [
      { id: 'h1', x: 54, y: 60, label: 'Warm chai lip', text: 'Soft matte comfort formula built for long dinners.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-09-19',
    isDummy: true,
  },
  {
    id: 'look-10',
    slug: 'monsoon-silk-bridal',
    title: 'Monsoon silk bridal',
    image: '/images/look-monsoon-silk-bridal.png',
    beforeImage: null,
    imageLabel: 'Bridal · Monsoon silk',
    beforeLabel: null,
    alt: 'Placeholder frame for monsoon silk bridal look',
    beforeAlt: null,
    aspect: 'portrait',
    categories: ['bridal', 'reception'],
    occasions: ['Bridal', 'Muhurtham'],
    style: 'Modern classic',
    finish: 'Airbrush humidity-lock',
    hair: 'Braided low bun',
    note: 'Engineered specifically for coastal humidity using ultra-thin waterproof prep and softly muted rosewood tones.',
    hotspots: [
      { id: 'h1', x: 48, y: 48, label: 'Humidity-lock base', text: 'Waterproof barrier prep underneath breathable airbrush layers.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-09-08',
    isDummy: true,
  },
  {
    id: 'look-11',
    slug: 'sculpted-bronze-campaign',
    title: 'Sculpted bronze campaign',
    image: '/images/look-bronze-campaign.png',
    beforeImage: null,
    imageLabel: 'Editorial · Sculpted bronze',
    beforeLabel: null,
    alt: 'Placeholder frame for sculpted bronze fashion campaign look',
    beforeAlt: null,
    aspect: 'landscape',
    categories: ['editorial'],
    occasions: ['Editorial'],
    style: 'Monochrome editorial',
    finish: 'Velvet luminous',
    hair: 'Brushed-back texture',
    note: 'Single-family cocoa and bronze tones sweeping eyes, temples, and lips for warm studio strobes.',
    hotspots: [
      { id: 'h1', x: 52, y: 38, label: 'Draped bronze contour', text: 'Blended seamlessly from crease through temples for architectural shape.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-08-30',
    isDummy: true,
  },
  {
    id: 'look-12',
    slug: 'pastel-pearl-engagement',
    title: 'Pastel pearl engagement',
    image: '/images/look-pastel-pearl-engagement.png',
    beforeImage: null,
    imageLabel: 'Engagement · Pastel pearl',
    beforeLabel: null,
    alt: 'Placeholder frame for pastel pearl engagement look',
    beforeAlt: null,
    aspect: 'portrait',
    categories: ['engagement', 'party'],
    occasions: ['Engagement', 'Party'],
    style: 'Soft romantic',
    finish: 'Pearl-glow HD',
    hair: 'Soft half-up curls',
    note: 'Opalescent inner eye glow with rose-quartz blush balanced against pearl drop earrings and sheer tulle.',
    hotspots: [
      { id: 'h1', x: 47, y: 35, label: 'Pearl inner corner', text: 'Finely milled champagne shimmer that catches soft twilight.' },
      { id: 'h2', x: 56, y: 50, label: 'Rose-quartz veil', text: 'Sheer liquid blush layered over luminous skin tint.' },
    ],
    featured: false,
    published: true,
    consentConfirmed: true,
    createdAt: '2026-08-18',
    isDummy: true,
  },
];

function matchesSearch(look: LookItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    look.title,
    look.style,
    look.finish,
    look.hair,
    look.note,
    ...look.categories,
    ...look.occasions,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

function sortLooks(looks: LookItem[], sort: LookQueryParams['sort']): LookItem[] {
  const copy = [...looks];
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'featured':
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }
}

export async function getLooks(params: LookQueryParams = {}): Promise<LookListResponse> {
  if (isApiMode()) {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.search?.trim()) qs.set('q', params.search.trim());
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    const query = qs.toString();
    return fetchApiJson<LookListResponse>(query ? `/api/looks?${query}` : '/api/looks');
  }

  const category = params.category?.trim() || 'all';
  const search = params.search?.trim() || '';
  const sort = params.sort ?? 'featured';
  const pageSize = params.pageSize ?? 6;
  const page = Math.max(1, params.page ?? 1);

  const published = DUMMY_LOOKS.filter((item) => item.published && item.consentConfirmed);
  const searchMatched = published.filter((item) => matchesSearch(item, search));

  const counts: Record<string, number> = { all: searchMatched.length };
  for (const cat of PORTFOLIO_CATEGORIES) {
    if (cat.slug === 'all') continue;
    counts[cat.slug] = searchMatched.filter((item) => item.categories.includes(cat.slug)).length;
  }

  const filtered =
    category === 'all'
      ? searchMatched
      : searchMatched.filter((item) => item.categories.includes(category));

  const sorted = sortLooks(filtered, sort);
  const end = page * pageSize;
  const items = sorted.slice(0, end);

  return {
    items,
    total: sorted.length,
    page,
    pageSize,
    hasMore: end < sorted.length,
    counts,
  };
}

export async function getLookBySlug(slug: string): Promise<LookDetailResponse | null> {
  if (isApiMode()) {
    const res = await fetch(`${getApiBase()}/api/looks/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API request failed (${res.status}) for look ${slug}`);
    return (await res.json()) as LookDetailResponse;
  }

  const published = sortLooks(
    DUMMY_LOOKS.filter((item) => item.published && item.consentConfirmed),
    'featured',
  );
  const idx = published.findIndex((item) => item.slug === slug);
  if (idx === -1) return null;
  const look = published[idx];
  if (!look) return null;

  const prevSlug = published[(idx - 1 + published.length) % published.length]?.slug ?? null;
  const nextSlug = published[(idx + 1) % published.length]?.slug ?? null;

  const related = published
    .filter(
      (item) =>
        item.slug !== look.slug &&
        (item.categories.some((c) => look.categories.includes(c)) || item.finish === look.finish),
    )
    .slice(0, 3);

  return {
    look,
    related,
    prevSlug,
    nextSlug,
  };
}

export async function getAllPublishedLooks(): Promise<LookItem[]> {
  if (isApiMode()) {
    const data = await fetchApiJson<LookListResponse>('/api/looks?page=1&pageSize=48');
    return data.items;
  }

  return sortLooks(
    DUMMY_LOOKS.filter((item) => item.published && item.consentConfirmed),
    'featured',
  );
}

export async function getLooksByIds(ids: readonly string[]): Promise<LookItem[]> {
  const idSet = new Set(ids);
  return DUMMY_LOOKS.filter((item) => idSet.has(item.id) && item.published);
}

/**
 * DUMMY COURSES, PACKAGES & FAQs — replaced via Express API in the API milestone.
 */
const DUMMY_COURSES: CourseOption[] = [
  {
    slug: 'self-grooming-intensive',
    title: 'Self-grooming intensive',
    level: 'Beginner',
    duration: '2 days · Small batch',
    batches: ['2027-01-23', '2027-02-20'],
  },
  {
    slug: 'pro-bridal-foundation',
    title: 'Pro bridal foundations',
    level: 'Beginner to intermediate',
    duration: '4 weeks · Hands-on',
    batches: ['2027-02-01', '2027-03-08'],
  },
  {
    slug: 'skin-first-masterclass',
    title: 'Skin-first bridal masterclass',
    level: 'Working artists',
    duration: '3 days · Intensive',
    batches: ['2027-02-15', '2027-03-22'],
  },
];

const DUMMY_PACKAGES: PackageOption[] = [
  { name: 'Classic', summary: 'HD bridal makeup, classic hairstyling & saree draping.' },
  { name: 'Signature', summary: 'HD or airbrush base, bespoke hairstyling, draping & prep ritual.' },
  { name: 'Premium', summary: 'Full-day artistry, trial session, outfit changeover & touch-up kit.' },
];

const DUMMY_FAQS: FaqItem[] = [
  {
    id: 'faq-confirm',
    question: 'Does submitting this enquiry confirm my booking?',
    answer:
      'No. Sending an enquiry checks availability for your date. A booking is only confirmed once the artist speaks with you directly and shares next steps.',
  },
  {
    id: 'faq-phone',
    question: 'Can I reach out directly on WhatsApp instead?',
    answer:
      'Yes. Saving the enquiry first helps share your exact date, venue, and inspiration looks in one structured WhatsApp message.',
  },
  {
    id: 'faq-travel',
    question: 'Do you travel outside Surat?',
    answer:
      'Yes, venue travel across Surat and destination weddings are available. Travel terms are outlined clearly in your quote.',
  },
  {
    id: 'faq-classes',
    question: 'How do academy enquiries differ from bridal enquiries?',
    answer:
      'Choosing Academy / classes switches the wizard to course, preferred batch, and experience questions so you skip irrelevant event fields.',
  },
];

export async function getCourseOptions(): Promise<CourseOption[]> {
  return DUMMY_COURSES;
}

export async function getPackageOptions(): Promise<PackageOption[]> {
  return DUMMY_PACKAGES;
}

export async function getContactFaqs(): Promise<FaqItem[]> {
  return DUMMY_FAQS;
}

export interface FindYourLookOptions {
  occasions: string[];
  styles: string[];
  finishes: string[];
  hairs: string[];
}

export async function getFindYourLookOptions(): Promise<FindYourLookOptions> {
  const published = DUMMY_LOOKS.filter((l) => l.published && l.consentConfirmed);
  return {
    occasions: Array.from(new Set(published.flatMap((l) => l.occasions))).sort(),
    styles: Array.from(new Set(published.map((l) => l.style))).sort(),
    finishes: Array.from(new Set(published.map((l) => l.finish))).sort(),
    hairs: Array.from(new Set(published.map((l) => l.hair))).sort(),
  };
}

/**
 * Mock enquiry persistence keyed by idempotencyKey so double submits never duplicate records.
 * Supports deterministic error simulation via `options.simulateError` for QA / Playwright.
 */
const mockSubmittedEnquiries = new Map<string, EnquirySubmitResult>();
const MOCK_STORAGE_KEY = 'aanya_mock_enquiries';

function readStoredEnquiry(idempotencyKey: string): EnquirySubmitResult | null {
  const mem = mockSubmittedEnquiries.get(idempotencyKey);
  if (mem) return mem;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, EnquirySubmitResult>;
    return map[idempotencyKey] ?? null;
  } catch {
    return null;
  }
}

function storeSubmittedEnquiry(result: EnquirySubmitResult): void {
  mockSubmittedEnquiries.set(result.idempotencyKey, result);
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(MOCK_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, EnquirySubmitResult>) : {};
    map[result.idempotencyKey] = result;
    window.sessionStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export class EnquirySubmitError extends Error {
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string>;

  constructor(code: string, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'EnquirySubmitError';
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export async function submitEnquiry(
  input: EnquiryFormValues,
  options?: { simulateError?: boolean; delayMs?: number },
): Promise<EnquirySubmitResult> {
  if (isApiMode() && !options?.simulateError) {
    const res = await fetch(`${getApiBase()}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const body = (await res.json().catch(() => null)) as
      | EnquirySubmitResult
      | { error?: { code?: string; message?: string; fields?: Record<string, string> } }
      | null;

    if (!res.ok) {
      const errObj = body && 'error' in body ? body.error : undefined;
      throw new EnquirySubmitError(
        errObj?.code ?? 'API_ERROR',
        errObj?.message ??
          'We could not save your enquiry right now. Everything you typed is safe below — retry or reach out on WhatsApp or phone.',
        errObj?.fields,
      );
    }

    return body as EnquirySubmitResult;
  }

  const delayMs = options?.delayMs ?? 450;
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const parsed = enquiryFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    throw new EnquirySubmitError(
      'VALIDATION_ERROR',
      'Please review the highlighted fields before submitting.',
      fieldErrors,
    );
  }

  // Silent honeypot reject (returns neutral error instead of leaking bot detection details).
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    throw new EnquirySubmitError('REJECTED', 'Unable to submit this enquiry. Please try again.');
  }

  // Deterministic failure test hook (for Playwright & QA).
  if (options?.simulateError) {
    throw new EnquirySubmitError(
      'NETWORK_ERROR',
      'We could not save your enquiry right now. Everything you typed is safe below — retry or reach out on WhatsApp or phone.',
    );
  }

  // Idempotency guard prevents duplicate enquiries on double click or retry.
  const existing = readStoredEnquiry(parsed.data.idempotencyKey);
  if (existing) {
    return { ...existing, duplicate: true };
  }

  const looks = await getLooksByIds(parsed.data.lookIds);
  const course = DUMMY_COURSES.find((c) => c.slug === parsed.data.courseSlug);

  const result: EnquirySubmitResult = {
    id: `enq_${Date.now().toString(36)}`,
    idempotencyKey: parsed.data.idempotencyKey,
    duplicate: false,
    receivedAt: new Date().toISOString(),
    status: 'new',
    whatsappMessage: formatEnquiryWhatsAppMessage(
      parsed.data,
      looks.map((l) => l.title),
      course?.title,
    ),
  };

  storeSubmittedEnquiry(result);
  return result;
}

export function getMockEnquiryCount(): number {
  if (typeof window === 'undefined') return mockSubmittedEnquiries.size;
  try {
    const raw = window.sessionStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) return mockSubmittedEnquiries.size;
    const map = JSON.parse(raw) as Record<string, EnquirySubmitResult>;
    return Object.keys(map).length;
  } catch {
    return mockSubmittedEnquiries.size;
  }
}

/**
 * MILESTONE 5 PAGE DATA — clearly marked dummy/placeholder content.
 * Dummy prices and placeholder reviews must NOT reach the live site.
 */
export async function getBridalPageData(): Promise<BridalPageData> {
  const bridalLooks = DUMMY_LOOKS.filter(
    (l) =>
      l.published &&
      l.consentConfirmed &&
      l.categories.some((c) =>
        ['bridal', 'engagement', 'reception', 'haldi', 'mehendi', 'sangeet'].includes(c),
      ),
  );

  return {
    occasions: ['All', 'Bridal', 'Muhurtham', 'Engagement', 'Reception', 'Haldi', 'Mehendi', 'Sangeet'],
    packages: [
      {
        id: 'pkg-classic',
        serviceSlug: 'bridal',
        name: 'Classic',
        tagline: 'Timeless HD bridal artistry for a calm single-event morning.',
        priceFrom: 18000,
        isDummyPrice: true,
        featured: false,
        features: [
          { label: 'Skin prep & hydration', value: 'yes' },
          { label: 'HD bridal makeup', value: 'yes' },
          { label: 'Airbrush upgrade', value: 'optional' },
          { label: 'Classic hairstyling', value: 'yes' },
          { label: 'Saree / dupatta draping', value: 'yes' },
          { label: 'Lashes & touch-up blot kit', value: 'yes' },
          { label: 'Dedicated trial session', value: 'optional' },
          { label: 'Second outfit changeover', value: 'no' },
          { label: 'Extended ceremony stay-on', value: 'no' },
        ],
      },
      {
        id: 'pkg-signature',
        serviceSlug: 'bridal',
        name: 'Signature',
        tagline: 'Our most requested balance of skin-first HD or airbrush finish and full styling.',
        priceFrom: 26000,
        isDummyPrice: true,
        featured: true,
        features: [
          { label: 'Skin prep & hydration', value: 'yes' },
          { label: 'HD bridal makeup', value: 'yes' },
          { label: 'Airbrush upgrade', value: 'yes' },
          { label: 'Classic hairstyling', value: 'yes' },
          { label: 'Saree / dupatta draping', value: 'yes' },
          { label: 'Lashes & touch-up blot kit', value: 'yes' },
          { label: 'Dedicated trial session', value: 'optional' },
          { label: 'Second outfit changeover', value: 'yes' },
          { label: 'Extended ceremony stay-on', value: 'no' },
        ],
      },
      {
        id: 'pkg-premium',
        serviceSlug: 'bridal',
        name: 'Premium',
        tagline: 'Full-day calm companionship from trial through final reception portraits.',
        priceFrom: 42000,
        isDummyPrice: true,
        featured: false,
        features: [
          { label: 'Skin prep & hydration', value: 'yes' },
          { label: 'HD bridal makeup', value: 'yes' },
          { label: 'Airbrush upgrade', value: 'yes' },
          { label: 'Classic hairstyling', value: 'yes' },
          { label: 'Saree / dupatta draping', value: 'yes' },
          { label: 'Lashes & touch-up blot kit', value: 'yes' },
          { label: 'Dedicated trial session', value: 'yes' },
          { label: 'Second outfit changeover', value: 'yes' },
          { label: 'Extended ceremony stay-on', value: 'yes' },
        ],
      },
    ],
    looks: bridalLooks,
    terms: [
      {
        id: 'term-trial',
        title: 'Trial sessions',
        content:
          'Trials can be scheduled 4 to 8 weeks before your ceremony in natural daylight at the studio. They cover undertone matching, eye intensity, and one hairstyle direction.',
      },
      {
        id: 'term-travel',
        title: 'Venue travel & destination weddings',
        content:
          'On-location coverage is available across Surat and for destination weddings across India. Travel, early-morning call charges, and accommodation are itemized transparently in your quote.',
      },
      {
        id: 'term-booking',
        title: 'Booking & date holds',
        content:
          'Submitting an enquiry checks availability only and does not hold or confirm a date. Dates are formally blocked only after a direct consultation and written confirmation.',
      },
      {
        id: 'term-cancellation',
        title: 'Rescheduling & cancellation',
        content:
          'Rescheduling requests depend on date availability and should be shared as early as possible. Exact retainer and cancellation terms are included clearly in every personalized proposal.',
      },
    ],
  };
}

export async function getPartyPageData(): Promise<PartyPageData> {
  const looks = DUMMY_LOOKS.filter(
    (l) => l.published && l.consentConfirmed && l.categories.some((c) => ['party', 'sangeet', 'reception'].includes(c)),
  );

  return {
    offerings: [
      {
        slug: 'party',
        title: 'Party & cocktail glam',
        summary:
          'Effortless, long-wear looks for wedding guests, receptions, cocktail nights, and milestone dinners.',
        includes: ['Skin-first prep', 'Luminous HD or satin finish', 'Custom eye balance', 'Lashes'],
        image: '/images/look-candlelit-party.png',
        imageLabel: 'Party glam portrait',
        occasionParam: 'Party',
      },
      {
        slug: 'personal-makeover',
        title: 'Personal makeover',
        summary:
          'One-on-one transformations tailored for family celebrations, festive portraits, and everyday confidence.',
        includes: ['Undertone matching', 'Natural skin enhancement', 'Light brow & lip shaping'],
        image: '/images/finishing-detail.png',
        imageLabel: 'Personal makeover frame',
        occasionParam: 'Party',
      },
      {
        slug: 'hair-draping',
        title: 'Hairstyling & saree draping',
        summary:
          'Crisp Kanjeevaram and organza pleats, low buns, textured braids, and sleek blowouts pinned cleanly for comfort.',
        includes: ['Heat-safe hair prep', 'Fresh flower placement', 'Pre-pleating option', 'Secure invisible pinning'],
        image: '/images/hair-draping.png',
        imageLabel: 'Hair & drape studio frame',
        occasionParam: 'Party',
      },
      {
        slug: 'groups',
        title: 'Family & group bookings',
        summary:
          'Coordinated getting-ready timelines for mothers, sisters, bridesmaids, and wedding parties with calm assistant support.',
        includes: ['Staggered timing plan', 'Matched natural aesthetics', 'On-location setup'],
        image: '/images/studio-morning.png',
        imageLabel: 'Group styling session',
        occasionParam: 'Party',
      },
    ],
    looks,
  };
}

export async function getEditorialPageData(): Promise<EditorialPageData> {
  return {
    pillars: [
      {
        slug: 'editorial',
        title: 'Editorial',
        description: 'Print and digital beauty crafted to hold up under macro lenses and quiet natural light.',
      },
      {
        slug: 'fashion',
        title: 'Fashion',
        description: 'Campaign and lookbook direction built to echo garment silhouettes, textiles, and moodboards.',
      },
      {
        slug: 'celebrity',
        title: 'Celebrity',
        description: 'Discreet, press-ready glam with calm turnaround and flash-tested finishes.',
      },
      {
        slug: 'stage',
        title: 'Stage',
        description: 'Sculpted definition engineered for distance, warm spotlights, and live performance.',
      },
    ],
    gallery: [
      {
        id: 'ed-1',
        title: 'Monochrome resortwear',
        category: 'Editorial',
        caption: 'Second-skin balm texture and raw brows for morning studio light.',
        image: '/images/look-quiet-linen-editorial.png',
        imageLabel: 'Editorial 01 · Linen campaign',
        alt: 'Placeholder frame for monochrome linen editorial look',
        aspect: 'portrait',
      },
      {
        id: 'ed-2',
        title: 'Handloom drape series',
        category: 'Fashion',
        caption: 'Draped bronze contour paired with brushed-back hair for silk textiles.',
        image: '/images/look-bronze-campaign.png',
        imageLabel: 'Fashion 02 · Handloom lookbook',
        alt: 'Placeholder frame for handloom fashion lookbook portrait',
        aspect: 'editorial',
      },
      {
        id: 'ed-3',
        title: 'Evening press preview',
        category: 'Celebrity',
        caption: 'Velvet espresso tight-line and soft satin complexion under camera flash.',
        image: '/images/look-espresso-reception.png',
        imageLabel: 'Celebrity 03 · Evening press',
        alt: 'Placeholder frame for celebrity press preview beauty look',
        aspect: 'portrait',
      },
      {
        id: 'ed-4',
        title: 'Classical stage recital',
        category: 'Stage',
        caption: 'Crisp linear eye framing designed to read effortlessly from the auditorium.',
        image: '/images/look-champagne-sangeet.png',
        imageLabel: 'Stage 04 · Spotlight look',
        alt: 'Placeholder frame for classical stage performance makeup',
        aspect: 'landscape',
      },
      {
        id: 'ed-5',
        title: 'Jewellery close-up study',
        category: 'Editorial',
        caption: 'Zero heavy powdering so skin luminosity complements heritage gold.',
        image: '/images/look-heritage-sindoor.png',
        imageLabel: 'Editorial 05 · Jewellery study',
        alt: 'Placeholder frame for jewellery close-up beauty editorial',
        aspect: 'editorial',
      },
    ],
    credits: [
      {
        id: 'cr-1',
        role: 'Photography',
        name: 'Sample studio credit',
        project: 'Autumn linen campaign (placeholder)',
      },
      {
        id: 'cr-2',
        role: 'Styling',
        name: 'Sample wardrobe team',
        project: 'Handloom editorial story (placeholder)',
      },
      {
        id: 'cr-3',
        role: 'Art direction',
        name: 'Sample creative desk',
        project: 'Jewellery portrait series (placeholder)',
      },
      {
        id: 'cr-4',
        role: 'Publication',
        name: 'Sample digital issue',
        project: 'South India craft feature (placeholder)',
      },
    ],
  };
}

export async function getAcademyPageData(): Promise<AcademyPageData> {
  return {
    courses: [
      {
        slug: 'self-grooming-intensive',
        title: 'Self-grooming intensive',
        level: 'Beginner',
        duration: '2 days · 6 hours total',
        fee: 8500,
        isDummyPrice: true,
        summary: 'Learn a calm, flattering 15-minute everyday routine plus an effortless festive look using your own kit.',
        highlights: ['Personal undertone audit', 'Skin prep for daily wear', 'Quick eye & lip transitions'],
        batches: [
          { id: 'b-sg-1', startDate: '2027-01-23', seats: 6, schedule: 'Sat–Sun, 10:30 AM – 1:30 PM' },
          { id: 'b-sg-2', startDate: '2027-02-20', seats: 8, schedule: 'Sat–Sun, 10:30 AM – 1:30 PM' },
        ],
      },
      {
        slug: 'pro-bridal-foundation',
        title: 'Pro bridal foundations',
        level: 'Beginner to intermediate',
        duration: '4 weeks · Small batch',
        fee: 65000,
        isDummyPrice: true,
        summary: 'Hands-on mastery of Indian skin undertones, colour correction, HD & airbrush base work, hairstyling, and draping.',
        highlights: ['Live supervised practice', 'Client kit curation guide', 'Portfolio lighting basics'],
        batches: [
          { id: 'b-pf-1', startDate: '2027-02-01', seats: 4, schedule: 'Mon–Thu, 11:00 AM – 3:00 PM' },
          { id: 'b-pf-2', startDate: '2027-03-08', seats: 6, schedule: 'Mon–Thu, 11:00 AM – 3:00 PM' },
        ],
      },
      {
        slug: 'skin-first-masterclass',
        title: 'Skin-first bridal masterclass',
        level: 'Working artists',
        duration: '3 days · Intensive',
        fee: 32000,
        isDummyPrice: true,
        summary: 'Refine close-up texture, humidity-resistant prep, and understated modern bridal looks for editorial portfolios.',
        highlights: ['Zero-cake base layering', 'Lighting & camera tests', 'Direct 1-on-1 feedback'],
        batches: [
          { id: 'b-sm-1', startDate: '2027-02-15', seats: 5, schedule: 'Tue–Thu, 11:00 AM – 4:00 PM' },
          { id: 'b-sm-2', startDate: '2027-03-22', seats: 6, schedule: 'Tue–Thu, 11:00 AM – 4:00 PM' },
        ],
      },
    ],
    syllabus: [
      {
        id: 'skin-prep',
        title: 'Skin prep',
        summary: 'Building a calm, balanced canvas across dry, oily, combination, and mature skin.',
        topics: ['Identifying skin barrier needs', 'Humidity-safe hydration', 'Targeted priming without pilling', 'Sanitation & brush hygiene'],
      },
      {
        id: 'base',
        title: 'Base',
        summary: 'Seamless Indian undertone matching, light correction, and flashback-free setting.',
        topics: ['Olive, golden & neutral undertones', 'Micro-concealing pigmentation', 'HD brush vs airbrush misting', 'Strategic powder placement'],
      },
      {
        id: 'eyes',
        title: 'Eyes',
        summary: 'Tailored shaping for hooded, almond, round, and deep-set eyes with quiet precision.',
        topics: ['Soft diffused kohl & liner', 'Satin bridal dimension', 'Individual lash customization', 'Feathered natural brows'],
      },
      {
        id: 'lips',
        title: 'Lips',
        summary: 'Long-wear sculpted lips that stay comfortable through long ceremonies.',
        topics: ['Lip prep & neutralization', 'Balancing two-toned lips', 'Satin, soft-matte & tinted finishes', 'Fade-graceful touch-up technique'],
      },
      {
        id: 'complete-look',
        title: 'Complete look',
        summary: 'Bringing makeup, hairstyling, draping, jewellery, and client care into one cohesive story.',
        topics: ['Natural light check vs flash', 'Saree pleating & dupatta pinning', 'Client timeline pacing', 'Calm communication on wedding mornings'],
      },
    ],
    studentWork: [
      {
        id: 'sw-1',
        title: 'Morning bridal practice',
        caption: 'Soft rosewood tones and sheer skin finish from Batch 04 (placeholder).',
        image: '/images/look-pastel-pearl-engagement.png',
        imageLabel: 'Student look 01',
        alt: 'Placeholder frame for student bridal practice work',
      },
      {
        id: 'sw-2',
        title: 'Evening satin reception',
        caption: 'Smoked cocoa lid with balanced highlight (placeholder).',
        image: '/images/look-espresso-reception.png',
        imageLabel: 'Student look 02',
        alt: 'Placeholder frame for student reception practice work',
      },
      {
        id: 'sw-3',
        title: 'Daylight minimalist base',
        caption: 'No-cake undertone matching exercise (placeholder).',
        image: '/images/look-sunlit-haldi.png',
        imageLabel: 'Student look 03',
        alt: 'Placeholder frame for student daylight makeup study',
      },
    ],
  };
}

export async function getAboutPageData(): Promise<AboutPageData> {
  return {
    story: [
      'Amrita Gupta Makeover Studio began with a simple observation: too many women stepped out of bridal chairs looking like someone else. We built a calmer alternative — skin-first, unhurried, and anchored in natural light.',
      'Whether it is a 5:00 AM Kanjeevaram muhurtham, an intimate reception, an editorial campaign, or a small-batch academy morning, every appointment begins by listening to how you want to feel.',
      'Our aesthetic balances editorial restraint with real durability for Indian celebrations, warm climates, and hours of genuine emotion.',
    ],
    training: [
      {
        period: 'Foundation',
        title: 'Classical colour theory & skin science',
        detail: 'Trained in undertone calibration, sensitive-skin prep, and camera-aware layering (placeholder bio).',
      },
      {
        period: 'Editorial & film',
        title: 'Lighting, texture & movement on set',
        detail: 'Experience adapting looks across harsh daylight, warm temple lamps, and studio strobes (placeholder bio).',
      },
      {
        period: 'Academy',
        title: 'Mentoring independent artists',
        detail: 'Curriculum built around hands-on feedback, hygiene standards, and calm client hospitality (placeholder bio).',
      },
    ],
    principles: [
      {
        title: 'Skin stays visible',
        body: 'We enhance texture instead of masking it beneath heavy opaque layers.',
      },
      {
        title: 'Calm over chaos',
        body: 'Thoughtful prep, clean tools, and quiet pacing turn getting ready into part of the celebration.',
      },
      {
        title: 'Timeless, never loud',
        body: 'Balanced proportions that feel modern today and still authentic in twenty years.',
      },
    ],
    behindTheChair: [
      {
        id: 'atc-1',
        label: 'Window light setup',
        caption: 'Shade matching is always checked beside daylight before locking the final finish.',
        image: '/images/studio-morning.png',
        aspect: 'landscape',
      },
      {
        id: 'atc-2',
        label: 'Sanitized studio kit',
        caption: 'Brushes, palettes, and disposable tools are prepared fresh for every single booking.',
        image: '/images/studio-kit.png',
        aspect: 'landscape',
      },
      {
        id: 'atc-3',
        label: 'Quiet morning prep',
        caption: 'Hydration and unhurried conversation before a single drop of foundation.',
        image: '/images/finishing-detail.png',
        aspect: 'portrait',
        arched: true,
      },
    ],
    testimonials: DUMMY_TESTIMONIALS,
  };
}
