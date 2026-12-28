import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  enquiryFormSchema,
  formatEnquiryWhatsAppMessage,
  lookSortSchema,
  type EnquirySubmitResult,
} from '@makeover/shared';
import type { Env } from '../env.js';
import { AppError } from '../errors.js';
import {
  CourseModel,
  EnquiryModel,
  LookModel,
  PackageModel,
  ServiceModel,
  SettingsModel,
  TestimonialModel,
} from '../models/index.js';
import { createSignedImageUpload, uploadSignRequestSchema } from '../services/cloudinary.js';
import { findPublishedLookBySlug, listPublishedLooks } from '../services/looks.service.js';

const looksQuerySchema = z.strictObject({
  category: z.string().trim().max(40).optional(),
  search: z.string().trim().max(120).optional(),
  q: z.string().trim().max(120).optional(),
  sort: lookSortSchema.optional(),
  page: z.coerce.number().int().min(1).max(100).optional(),
  pageSize: z.coerce.number().int().min(1).max(48).optional(),
});

const packagesQuerySchema = z.strictObject({
  serviceSlug: z.string().trim().max(60).optional(),
});

export function createPublicController(env: Env) {
  return {
    async getLooks(req: Request, res: Response) {
      const query = looksQuerySchema.parse(req.query);
      const data = await listPublishedLooks({
        category: query.category,
        search: query.q ?? query.search,
        sort: query.sort,
        page: query.page,
        pageSize: query.pageSize,
      });
      res.status(200).json(data);
    },

    async getLookBySlug(req: Request, res: Response) {
      const slug = String(req.params.slug ?? '').trim();
      if (!slug) throw new AppError(400, 'INVALID_SLUG', 'Look slug is required.');
      const detail = await findPublishedLookBySlug(slug);
      if (!detail) throw new AppError(404, 'LOOK_NOT_FOUND', 'Look not found.');
      res.status(200).json(detail);
    },

    async getServices(_req: Request, res: Response) {
      const items = await ServiceModel.find({ published: true }).sort({ order: 1 }).lean();
      res.status(200).json({ items });
    },

    async getPackages(req: Request, res: Response) {
      const query = packagesQuerySchema.parse(req.query);
      const filter: Record<string, unknown> = { published: true };
      if (query.serviceSlug) filter.serviceSlug = query.serviceSlug;
      const items = await PackageModel.find(filter).sort({ order: 1 }).lean();
      res.status(200).json({ items });
    },

    async getCourses(_req: Request, res: Response) {
      const items = await CourseModel.find({ published: true }).sort({ order: 1 }).lean();
      res.status(200).json({ items });
    },

    async getTestimonials(_req: Request, res: Response) {
      const items = await TestimonialModel.find({
        published: true,
        consentConfirmed: true,
      }).lean();
      res.status(200).json({ items });
    },

    async getSettings(_req: Request, res: Response) {
      const settings = await SettingsModel.findOne({ singletonKey: 'studio' }).lean();
      if (!settings) {
        throw new AppError(404, 'SETTINGS_NOT_FOUND', 'Studio settings have not been seeded yet.');
      }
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

    async createEnquiry(req: Request, res: Response) {
      const parsed = enquiryFormSchema.parse(req.body);

      // Silent honeypot check
      if (parsed.website && parsed.website.trim().length > 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Unable to accept this enquiry.');
      }

      // Idempotency lookup prevents duplicate enquiries on double click or network retry.
      const existing = await EnquiryModel.findOne({ idempotencyKey: parsed.idempotencyKey }).lean();
      if (existing) {
        const result: EnquirySubmitResult = {
          id: String(existing._id),
          idempotencyKey: parsed.idempotencyKey,
          duplicate: true,
          receivedAt: new Date(existing.consentAt).toISOString(),
          status: 'new',
          whatsappMessage: formatEnquiryWhatsAppMessage(parsed, []),
        };
        res.status(200).json(result);
        return;
      }

      const matchedLooks =
        parsed.lookIds.length > 0
          ? await LookModel.find({ slug: { $in: parsed.lookIds } })
              .select('title')
              .lean()
          : [];
      const matchedCourse = parsed.courseSlug
        ? await CourseModel.findOne({ slug: parsed.courseSlug }).select('title').lean()
        : null;

      const consentAt = new Date();
      const created = await EnquiryModel.create({
        type: parsed.type,
        idempotencyKey: parsed.idempotencyKey,
        lookIds: parsed.lookIds,
        status: 'new',
        consentAt,
        details: {
          name: parsed.name,
          phone: parsed.phone,
          email: parsed.email || undefined,
          occasion: parsed.occasion,
          eventDate: parsed.eventDate,
          venue: parsed.venue,
          packageName: parsed.packageName,
          peopleCount: parsed.peopleCount,
          courseSlug: parsed.courseSlug,
          batchStartDate: parsed.batchStartDate,
          experienceLevel: parsed.experienceLevel,
          learningGoal: parsed.learningGoal,
          style: parsed.style,
          finish: parsed.finish,
          hair: parsed.hair,
          notes: parsed.notes,
        },
      });

      const result: EnquirySubmitResult = {
        id: String(created._id),
        idempotencyKey: parsed.idempotencyKey,
        duplicate: false,
        receivedAt: consentAt.toISOString(),
        status: 'new',
        whatsappMessage: formatEnquiryWhatsAppMessage(
          parsed,
          matchedLooks.map((l) => l.title),
          matchedCourse?.title,
        ),
      };

      res.status(201).json(result);
    },

    signUpload(req: Request, res: Response) {
      uploadSignRequestSchema.parse(req.body);
      const signed = createSignedImageUpload(env);
      res.status(200).json(signed);
    },
  };
}
