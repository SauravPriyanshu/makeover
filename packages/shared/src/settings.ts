import { z } from 'zod';

/**
 * Indian mobile number validation (10 digits starting 6-9, with optional +91 / 91 prefix).
 */
export const indianMobileSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s-]/g, ''))
  .refine((val) => /^(?:\+91|91)?[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit Indian mobile number (with or without +91).',
  });

/**
 * Strict YYYY-MM-DD date string schema (event dates stored as calendar dates, never UTC shifted).
 */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.');

export const studioSettingsSchema = z.strictObject({
  brand: z.string().min(1),
  tagline: z.string().min(1),
  phone: z.string().min(1),
  /** Digits-only international number used in https://wa.me/<number> links */
  whatsapp: z.string().regex(/^\d{10,15}$/, 'WhatsApp number must contain digits only.'),
  instagramHandle: z.string().min(1),
  instagramUrl: z.string().url(),
  email: z.string().email().optional(),
  city: z.string().min(1),
  areas: z.array(z.string().min(1)).min(1),
  hours: z.string().min(1),
  isPlaceholder: z.boolean().default(true),
});

export type StudioSettings = z.infer<typeof studioSettingsSchema>;

export function buildWhatsAppUrl(whatsappDigits: string, message: string): string {
  const cleanDigits = whatsappDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}
