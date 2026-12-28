export interface AdminApiErrorShape {
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string>;
  };
}

export class AdminClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'AdminClientError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export async function adminFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const body = (await res.json().catch(() => null)) as (T & AdminApiErrorShape) | null;
  if (!res.ok) {
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !path.startsWith('/api/admin/login') &&
      !path.startsWith('/api/admin/me')
    ) {
      window.dispatchEvent(new Event('aanya-admin-expired'));
    }
    throw new AdminClientError(
      res.status,
      body?.error?.code ?? 'REQUEST_FAILED',
      body?.error?.message ?? 'Something went wrong. Please try again.',
      body?.error?.fields,
    );
  }
  return body as T;
}

export interface AdminLook {
  _id: string;
  slug: string;
  title: string;
  image?: string | null;
  imageLabel: string;
  alt: string;
  aspect: 'portrait' | 'editorial' | 'landscape' | 'square';
  categories: string[];
  occasions: string[];
  style: string;
  finish: string;
  hair: string;
  note: string;
  featured: boolean;
  published: boolean;
  consentConfirmed: boolean;
}

export interface AdminEnquiry {
  _id: string;
  type: string;
  status: 'new' | 'contacted' | 'closed';
  lookIds: string[];
  consentAt: string;
  createdAt?: string;
  details: {
    name?: string;
    phone?: string;
    email?: string;
    occasion?: string;
    eventDate?: string;
    venue?: string;
    packageName?: string;
    courseSlug?: string;
    batchStartDate?: string;
    experienceLevel?: string;
    notes?: string;
  };
}

export interface AdminService {
  _id: string;
  slug: string;
  name: string;
  summary: string;
  priceFrom?: number | null;
  published: boolean;
}

export interface AdminPackage {
  _id: string;
  serviceSlug: string;
  name: string;
  tagline: string;
  priceFrom?: number | null;
  isDummyPrice?: boolean;
  featured?: boolean;
}

export interface AdminCourse {
  _id: string;
  slug: string;
  title: string;
  level: string;
  duration: string;
  fee: number;
  isDummyPrice?: boolean;
  summary: string;
  highlights?: string[];
  syllabus?: string[];
  published?: boolean;
  order?: number;
  batches: Array<{ id: string; startDate: string; seats: number; schedule: string }>;
}

export interface AdminTestimonial {
  _id: string;
  name: string;
  occasion: string;
  quote: string;
  consentConfirmed: boolean;
  published: boolean;
}

export interface AdminSettings {
  brand: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  instagramHandle: string;
  instagramUrl: string;
  email?: string;
  city: string;
  areas: string[];
  hours: string;
}
