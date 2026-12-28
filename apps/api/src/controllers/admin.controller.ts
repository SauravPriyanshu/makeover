import argon2 from 'argon2';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { studioSettingsSchema } from '@makeover/shared';
import type { Env } from '../env.js';
import { AppError } from '../errors.js';
import {
  ADMIN_COOKIE_NAME,
  clearAdminSessionCookie,
  createDbSession,
  parseCookieHeader,
  revokeDbSessionByToken,
  setAdminSessionCookie,
  type AuthedRequest,
} from '../middleware/auth.js';
import {
  AdminModel,
  CourseModel,
  EnquiryModel,
  LookModel,
  PackageModel,
  ServiceModel,
  SessionModel,
  SettingsModel,
  TestimonialModel,
} from '../models/index.js';
import {
  createSignedImageUpload,
  destroyCloudinaryAsset,
  uploadSignRequestSchema,
} from '../services/cloudinary.js';
import { revalidateSitePaths } from '../services/revalidate.js';

const loginSchema = z.strictObject({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1, 'Enter your password.'),
  rememberMe: z.boolean().optional().default(false),
});

const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: z.string().min(8, 'Use at least 8 characters for the new password.').max(128),
});

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const optionalUrlOrNull = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || /^https?:\/\/.+/.test(v), {
    message: 'Image URL must start with http:// or https://',
  });

const lookWriteSchema = z.strictObject({
  slug: z.string().trim().optional(),
  title: z.string().trim().min(2, 'Add a short title for this look.').max(100),
  image: optionalUrlOrNull,
  beforeImage: optionalUrlOrNull,
  imageLabel: z.string().trim().min(1).max(80).optional(),
  beforeLabel: z.string().trim().max(80).nullable().optional(),
  alt: z.string().trim().min(2).max(200).optional(),
  aspect: z.enum(['portrait', 'editorial', 'landscape', 'square']).default('portrait'),
  categories: z.array(z.string().trim().min(1)).min(1, 'Choose at least one category.'),
  occasions: z.array(z.string().trim().min(1)).min(1, 'Add at least one occasion.'),
  style: z.string().trim().min(1).max(80).default('Timeless classic'),
  finish: z.string().trim().min(1).max(80).default('Luminous HD'),
  hair: z.string().trim().min(1).max(80).default('Classic low bun'),
  note: z.string().trim().min(1, 'Add a brief artist note.').max(800),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  consentConfirmed: z.boolean().default(false),
});

const lookPatchSchema = lookWriteSchema.partial();

const servicePatchSchema = z.strictObject({
  name: z.string().trim().min(2).max(80).optional(),
  summary: z.string().trim().min(2).max(300).optional(),
  priceFrom: z.number().int().min(0).nullable().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

const packagePatchSchema = z.strictObject({
  tagline: z.string().trim().min(2).max(240).optional(),
  priceFrom: z.number().int().min(0).nullable().optional(),
  isDummyPrice: z.boolean().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  features: z
    .array(
      z.strictObject({
        label: z.string().trim().min(1),
        value: z.enum(['yes', 'no', 'optional']),
      }),
    )
    .optional(),
});

const courseBatchSchema = z.strictObject({
  id: z.string().trim().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  seats: z.number().int().min(0).max(200),
  schedule: z.string().trim().min(1).max(100),
});

const courseWriteSchema = z.strictObject({
  slug: z.string().trim().min(2).max(100).optional(),
  title: z.string().trim().min(2, 'Add a course title.').max(100),
  level: z.string().trim().min(1, 'Add a level (e.g. Beginner).').max(80),
  duration: z.string().trim().min(1, 'Add a duration.').max(80),
  fee: z.number().int().min(0),
  isDummyPrice: z.boolean().default(false),
  summary: z.string().trim().min(2, 'Add a short summary.').max(400),
  highlights: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  syllabus: z.array(z.string().trim().min(1).max(160)).max(30).default([]),
  order: z.number().int().min(0).max(999).optional(),
  published: z.boolean().default(true),
  batches: z.array(courseBatchSchema).default([]),
});

const coursePatchSchema = courseWriteSchema.partial();

const testimonialWriteSchema = z.strictObject({
  name: z.string().trim().min(2, 'Add the client name.').max(80),
  occasion: z.string().trim().min(2, 'Add the occasion.').max(80),
  quote: z.string().trim().min(5, 'Add the review quote.').max(600),
  consentConfirmed: z.boolean().default(false),
  published: z.boolean().default(false),
});

const testimonialPatchSchema = testimonialWriteSchema.partial();

const enquiryStatusSchema = z.strictObject({
  status: z.enum(['new', 'contacted', 'closed']),
});

export function createAdminController(env: Env) {
  return {
    async login(req: Request, res: Response) {
      const parsed = loginSchema.parse(req.body);
      const admin = await AdminModel.findOne({ email: parsed.email }).select('+passwordHash');
      if (!admin) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
      }

      const valid = await argon2.verify(admin.passwordHash, parsed.password);
      if (!valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
      }

      const { token } = await createDbSession({
        adminId: String(admin._id),
        email: admin.email,
        rememberMe: parsed.rememberMe,
      });
      setAdminSessionCookie(res, token, env, parsed.rememberMe);
      res.status(200).json({ email: admin.email, rememberMe: parsed.rememberMe });
    },

    async logout(req: Request, res: Response) {
      const cookies = parseCookieHeader(req.headers.cookie);
      await revokeDbSessionByToken(cookies[ADMIN_COOKIE_NAME]);
      clearAdminSessionCookie(res, env);
      res.status(200).json({ ok: true });
    },

    me(req: AuthedRequest, res: Response) {
      res.status(200).json({
        email: req.admin?.email ?? null,
        rememberMe: req.admin?.rememberMe ?? false,
      });
    },

    async changePassword(req: AuthedRequest, res: Response) {
      const parsed = changePasswordSchema.parse(req.body);
      if (!req.admin) {
        throw new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.');
      }

      const admin = await AdminModel.findById(req.admin.adminId).select('+passwordHash');
      if (!admin) {
        throw new AppError(401, 'UNAUTHORIZED', 'Account not found.');
      }

      const valid = await argon2.verify(admin.passwordHash, parsed.currentPassword);
      if (!valid) {
        throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect.', {
          currentPassword: 'Current password is incorrect.',
        });
      }

      const nextHash = await argon2.hash(parsed.newPassword, { type: argon2.argon2id });
      admin.passwordHash = nextHash;
      await admin.save();

      // Sign out every other device for this admin while keeping the current session active.
      const deleted = await SessionModel.deleteMany({
        adminId: admin._id,
        _id: { $ne: req.admin.sessionId },
      });

      res.status(200).json({
        ok: true,
        signedOutOtherDevices: deleted.deletedCount ?? 0,
      });
    },

    signUpload(req: Request, res: Response) {
      uploadSignRequestSchema.parse(req.body);
      res.status(200).json(createSignedImageUpload(env));
    },

    // --- Looks (Photos) ---
    async listLooks(_req: Request, res: Response) {
      const items = await LookModel.find({}).sort({ createdAt: -1 }).lean();
      res.status(200).json({ items });
    },

    async createLook(req: Request, res: Response) {
      const parsed = lookWriteSchema.parse(req.body);
      if (parsed.published && !parsed.consentConfirmed) {
        throw new AppError(
          400,
          'CONSENT_REQUIRED',
          'Please confirm client consent before publishing this photo.',
          { consentConfirmed: 'Confirm client consent to publish.' },
        );
      }

      const baseSlug = slugify(parsed.slug || parsed.title) || `look-${Date.now()}`;
      const existing = await LookModel.findOne({ slug: baseSlug }).lean();
      const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

      const created = await LookModel.create({
        ...parsed,
        slug,
        imageLabel: parsed.imageLabel || parsed.title,
        alt: parsed.alt || `${parsed.title} by Amrita Gupta Makeover Studio`,
        createdDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
          new Date(),
        ),
        isDummy: false,
      });

      await revalidateSitePaths(env, ['/', '/portfolio', `/portfolio/${slug}`, '/find-your-look', '/bridal', '/party']);
      res.status(201).json({ item: created });
    },

    async updateLook(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = lookPatchSchema.parse(req.body);
      const doc = await LookModel.findById(id);
      if (!doc) throw new AppError(404, 'LOOK_NOT_FOUND', 'Look not found.');

      const nextPublished = parsed.published ?? doc.published;
      const nextConsent = parsed.consentConfirmed ?? doc.consentConfirmed;
      if (nextPublished && !nextConsent) {
        throw new AppError(
          400,
          'CONSENT_REQUIRED',
          'Please confirm client consent before publishing this photo.',
          { consentConfirmed: 'Confirm client consent to publish.' },
        );
      }

      Object.assign(doc, parsed);
      await doc.save();

      await revalidateSitePaths(env, ['/', '/portfolio', `/portfolio/${doc.slug}`, '/find-your-look', '/bridal', '/party']);
      res.status(200).json({ item: doc });
    },

    async deleteLook(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const deleted = await LookModel.findByIdAndDelete(id).lean();
      if (!deleted) throw new AppError(404, 'LOOK_NOT_FOUND', 'Look not found.');
      await revalidateSitePaths(env, ['/', '/portfolio', '/find-your-look', '/bridal', '/party']);
      res.status(200).json({ ok: true });
    },

    // --- Services ---
    async listServices(_req: Request, res: Response) {
      const items = await ServiceModel.find({}).sort({ order: 1 }).lean();
      res.status(200).json({ items });
    },

    async updateService(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = servicePatchSchema.parse(req.body);
      const updated = await ServiceModel.findByIdAndUpdate(
        id,
        { $set: parsed },
        { returnDocument: 'after', runValidators: true },
      ).lean();
      if (!updated) throw new AppError(404, 'SERVICE_NOT_FOUND', 'Service not found.');
      await revalidateSitePaths(env, ['/', '/bridal', '/party', '/editorial', '/academy']);
      res.status(200).json({ item: updated });
    },

    // --- Packages ---
    async listPackages(_req: Request, res: Response) {
      const items = await PackageModel.find({}).sort({ order: 1 }).lean();
      res.status(200).json({ items });
    },

    async updatePackage(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = packagePatchSchema.parse(req.body);
      const updated = await PackageModel.findByIdAndUpdate(
        id,
        { $set: parsed },
        { returnDocument: 'after', runValidators: true },
      ).lean();
      if (!updated) throw new AppError(404, 'PACKAGE_NOT_FOUND', 'Package not found.');
      await revalidateSitePaths(env, ['/bridal', '/contact']);
      res.status(200).json({ item: updated });
    },

    // --- Courses & Batches ---
    async listCourses(_req: Request, res: Response) {
      const items = await CourseModel.find({}).sort({ order: 1, createdAt: 1 }).lean();
      res.status(200).json({ items });
    },

    async createCourse(req: Request, res: Response) {
      const parsed = courseWriteSchema.parse(req.body);
      const baseSlug = slugify(parsed.slug || parsed.title) || `course-${Date.now()}`;
      const existing = await CourseModel.findOne({ slug: baseSlug }).lean();
      const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

      let order = parsed.order;
      if (typeof order !== 'number') {
        const last = await CourseModel.findOne({}).sort({ order: -1 }).select('order').lean();
        order = (last?.order ?? -1) + 1;
      }

      const created = await CourseModel.create({
        ...parsed,
        slug,
        order,
      });
      await revalidateSitePaths(env, ['/academy', '/contact']);
      res.status(201).json({ item: created });
    },

    async updateCourse(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = coursePatchSchema.parse(req.body);
      const updated = await CourseModel.findByIdAndUpdate(
        id,
        { $set: parsed },
        { returnDocument: 'after', runValidators: true },
      ).lean();
      if (!updated) throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found.');
      await revalidateSitePaths(env, ['/academy', '/contact']);
      res.status(200).json({ item: updated });
    },

    async deleteCourse(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const deleted = await CourseModel.findByIdAndDelete(id).lean();
      if (!deleted) throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found.');
      await revalidateSitePaths(env, ['/academy', '/contact']);
      res.status(200).json({ ok: true });
    },

    // --- Testimonials ---
    async listTestimonials(_req: Request, res: Response) {
      const items = await TestimonialModel.find({}).sort({ createdAt: -1 }).lean();
      res.status(200).json({ items });
    },

    async createTestimonial(req: Request, res: Response) {
      const parsed = testimonialWriteSchema.parse(req.body);
      if (parsed.published && !parsed.consentConfirmed) {
        throw new AppError(
          400,
          'CONSENT_REQUIRED',
          'Confirm client consent before publishing a review.',
          { consentConfirmed: 'Confirm client consent to publish.' },
        );
      }
      const created = await TestimonialModel.create({ ...parsed, isDummy: false });
      await revalidateSitePaths(env, ['/', '/about']);
      res.status(201).json({ item: created });
    },

    async updateTestimonial(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = testimonialPatchSchema.parse(req.body);
      const doc = await TestimonialModel.findById(id);
      if (!doc) throw new AppError(404, 'TESTIMONIAL_NOT_FOUND', 'Testimonial not found.');

      const nextPublished = parsed.published ?? doc.published;
      const nextConsent = parsed.consentConfirmed ?? doc.consentConfirmed;
      if (nextPublished && !nextConsent) {
        throw new AppError(
          400,
          'CONSENT_REQUIRED',
          'Confirm client consent before publishing a review.',
          { consentConfirmed: 'Confirm client consent to publish.' },
        );
      }

      Object.assign(doc, parsed);
      await doc.save();
      await revalidateSitePaths(env, ['/', '/about']);
      res.status(200).json({ item: doc });
    },

    async deleteTestimonial(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const deleted = await TestimonialModel.findByIdAndDelete(id).lean();
      if (!deleted) throw new AppError(404, 'TESTIMONIAL_NOT_FOUND', 'Testimonial not found.');
      await revalidateSitePaths(env, ['/', '/about']);
      res.status(200).json({ ok: true });
    },

    // --- Enquiries ---
    async listEnquiries(req: Request, res: Response) {
      const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
      const items =
        rawStatus === 'new' || rawStatus === 'contacted' || rawStatus === 'closed'
          ? await EnquiryModel.find({ status: rawStatus }).sort({ createdAt: -1 }).lean()
          : await EnquiryModel.find({}).sort({ createdAt: -1 }).lean();
      res.status(200).json({ items });
    },

    async updateEnquiryStatus(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const parsed = enquiryStatusSchema.parse(req.body);
      const updated = await EnquiryModel.findByIdAndUpdate(
        id,
        { $set: { status: parsed.status } },
        { returnDocument: 'after', runValidators: true },
      ).lean();
      if (!updated) throw new AppError(404, 'ENQUIRY_NOT_FOUND', 'Enquiry not found.');
      res.status(200).json({ item: updated });
    },

    async deleteEnquiry(req: Request, res: Response) {
      const id = String(req.params.id ?? '');
      const deleted = await EnquiryModel.findByIdAndDelete(id).lean();
      if (!deleted) throw new AppError(404, 'ENQUIRY_NOT_FOUND', 'Enquiry not found.');
      if (deleted.referenceImagePublicId) {
        await destroyCloudinaryAsset(env, deleted.referenceImagePublicId).catch(() => {});
      }
      res.status(200).json({ ok: true });
    },

    // --- Settings ---
    async getSettings(_req: Request, res: Response) {
      const settings = await SettingsModel.findOne({ singletonKey: 'studio' }).lean();
      if (!settings) throw new AppError(404, 'SETTINGS_NOT_FOUND', 'Settings not found.');
      res.status(200).json({
        brand: settings.brand,
        tagline: settings.tagline,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        instagramHandle: settings.instagramHandle,
        instagramUrl: settings.instagramUrl,
        ...(settings.email ? { email: settings.email } : {}),
        city: settings.city,
        areas: settings.areas,
        hours: settings.hours,
        isPlaceholder: Boolean(settings.isPlaceholder),
      });
    },

    async updateSettings(req: Request, res: Response) {
      const parsed = studioSettingsSchema.parse(req.body);
      const updated = await SettingsModel.findOneAndUpdate(
        { singletonKey: 'studio' },
        { $set: { ...parsed, isPlaceholder: false } },
        { upsert: true, returnDocument: 'after', runValidators: true },
      ).lean();
      await revalidateSitePaths(env, ['/', '/about', '/contact', '/privacy']);
      res.status(200).json({ item: updated });
    },
  };
}
