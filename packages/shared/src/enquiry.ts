import { z } from 'zod';
import { indianMobileSchema, isoDateSchema } from './settings.js';

/**
 * Returns today's calendar date as YYYY-MM-DD in India Standard Time (Asia/Kolkata).
 */
export function getTodayInIndia(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

/**
 * Verifies a YYYY-MM-DD string represents a real calendar date (rejects e.g. 2027-02-30).
 */
export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parts = dateStr.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

export const futureIndianDateSchema = isoDateSchema
  .refine(isValidCalendarDate, 'Enter a valid calendar date.')
  .refine(
    (dateStr) => dateStr >= getTodayInIndia(),
    'Choose today or a future date (India time).',
  );

export const enquiryTypeSchema = z.enum(['bridal', 'party', 'editorial', 'academy', 'general']);
export type EnquiryType = z.infer<typeof enquiryTypeSchema>;

export const packageTierSchema = z.enum(['Classic', 'Signature', 'Premium']);
export type PackageTier = z.infer<typeof packageTierSchema>;

export const experienceLevelSchema = z.enum(['beginner', 'enthusiast', 'working-artist']);
export type ExperienceLevel = z.infer<typeof experienceLevelSchema>;

export const enquiryFormSchema = z
  .strictObject({
    type: enquiryTypeSchema,
    idempotencyKey: z.string().min(8).max(128),
    /** Honeypot field — must stay empty for real visitors */
    website: z.string().optional(),

    // Event path fields (bridal, party, editorial, general)
    occasion: z.string().trim().optional(),
    eventDate: z.string().trim().optional(),
    venue: z.string().trim().max(160).optional(),
    packageName: z.string().trim().optional(),
    peopleCount: z.string().trim().max(24).optional(),

    // Academy / class path fields
    courseSlug: z.string().trim().optional(),
    batchStartDate: z.string().trim().optional(),
    experienceLevel: z.string().trim().optional(),
    learningGoal: z.string().trim().max(400).optional(),

    // Look preferences (prefilled from Look detail, Saved board, or Find Your Look)
    lookIds: z.array(z.string()).max(20),
    style: z.string().trim().max(80).optional(),
    finish: z.string().trim().max(80).optional(),
    hair: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(1000).optional(),

    // Visitor contact details
    name: z.string().trim().min(2, 'Please enter your name.').max(80),
    phone: indianMobileSchema,
    email: z
      .string()
      .trim()
      .refine((v) => !v || z.string().email().safeParse(v).success, {
        message: 'Enter a valid email address or leave this blank.',
      })
      .optional(),
    consent: z
      .boolean()
      .refine((val) => val === true, 'Please agree to be contacted regarding this enquiry.'),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'academy') {
      if (!data.courseSlug || data.courseSlug.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['courseSlug'],
          message: 'Please select a course.',
        });
      }
      if (!data.experienceLevel || data.experienceLevel.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['experienceLevel'],
          message: 'Please choose your current experience level.',
        });
      }
      return;
    }

    if (!data.occasion || data.occasion.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['occasion'],
        message: 'Please choose an occasion or service.',
      });
    }

    if (!data.eventDate || data.eventDate.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['eventDate'],
        message: 'Please choose your event date.',
      });
    } else {
      const dateCheck = futureIndianDateSchema.safeParse(data.eventDate);
      if (!dateCheck.success) {
        ctx.addIssue({
          code: 'custom',
          path: ['eventDate'],
          message: dateCheck.error.issues[0]?.message ?? 'Choose today or a future date.',
        });
      }
    }
  });

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

export interface EnquirySubmitResult {
  id: string;
  idempotencyKey: string;
  duplicate: boolean;
  receivedAt: string;
  status: 'new';
  whatsappMessage: string;
}

export interface CourseOption {
  slug: string;
  title: string;
  level: string;
  duration: string;
  batches: string[];
}

export interface PackageOption {
  name: PackageTier;
  summary: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function formatEnquiryWhatsAppMessage(
  data: EnquiryFormValues,
  lookTitles: string[],
  courseTitle?: string,
): string {
  const lines: string[] = [
    `Hello Amrita Gupta Makeover Studio, I just submitted an enquiry (not a confirmed booking yet).`,
    ``,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
  ];

  if (data.type === 'academy') {
    lines.push(`Enquiry type: Academy class`);
    if (courseTitle || data.courseSlug) lines.push(`Course: ${courseTitle ?? data.courseSlug}`);
    if (data.batchStartDate) lines.push(`Preferred batch: ${data.batchStartDate}`);
    if (data.experienceLevel) lines.push(`Experience: ${data.experienceLevel}`);
    if (data.learningGoal) lines.push(`Goal: ${data.learningGoal}`);
  } else {
    lines.push(`Occasion: ${data.occasion ?? data.type}`);
    if (data.eventDate) lines.push(`Event date: ${data.eventDate}`);
    if (data.packageName) lines.push(`Package: ${data.packageName}`);
    if (data.venue) lines.push(`Venue / area: ${data.venue}`);
    if (data.peopleCount) lines.push(`People: ${data.peopleCount}`);
    if (data.style) lines.push(`Style: ${data.style}`);
    if (data.finish) lines.push(`Finish: ${data.finish}`);
    if (data.hair) lines.push(`Hair: ${data.hair}`);
    if (lookTitles.length > 0) lines.push(`Saved / inspired looks: ${lookTitles.join(', ')}`);
  }

  if (data.notes) lines.push(`Notes: ${data.notes}`);

  return lines.join('\n');
}
