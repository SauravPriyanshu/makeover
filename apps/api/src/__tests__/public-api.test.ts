import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../db.js';
import { EnquiryModel, LookModel, TestimonialModel } from '../models/index.js';
import { runSeed } from '../scripts/seed.js';

const MONGOD_BIN = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
const TEST_PORT = 27099;

function formatDateInIndia(offsetDays: number): string {
  const target = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(target);
}

describe('Public Express API + MongoDB integration', () => {
  let mongodProc: ChildProcess | null = null;
  let tempDbPath = '';
  let app: ReturnType<typeof createApp>['app'];

  beforeAll(async () => {
    const uri = process.env.TEST_MONGODB_URI;
    let mongoUri = uri ?? `mongodb://127.0.0.1:${TEST_PORT}/makeover_test`;

    if (!uri && fs.existsSync(MONGOD_BIN)) {
      tempDbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'makeover-mongo-test-'));
      mongodProc = spawn(
        MONGOD_BIN,
        ['--dbpath', tempDbPath, '--port', String(TEST_PORT), '--bind_ip', '127.0.0.1', '--quiet'],
        { stdio: 'ignore' },
      );
      await new Promise((r) => setTimeout(r, 1500));
    } else if (!uri) {
      mongoUri = 'mongodb://127.0.0.1:27017/makeover_test';
    }

    await connectDatabase(mongoUri);
    await runSeed();

    const built = createApp({
      NODE_ENV: 'test',
      PORT: 0,
      LOG_LEVEL: 'silent',
      TRUST_PROXY: 0,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      MONGODB_URI: mongoUri,
      SESSION_SECRET: 'test-session-secret-key-123456',
      WEB_INTERNAL_URL: 'http://127.0.0.1:3000',
      CLOUDINARY_UPLOAD_FOLDER: 'amrita-gupta-studio/test',
    });
    app = built.app;
  }, 30_000);

  afterAll(async () => {
    await EnquiryModel.deleteMany({});
    await disconnectDatabase();
    if (mongodProc) {
      mongodProc.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 400));
    }
    if (tempDbPath) {
      fs.rmSync(tempDbPath, { recursive: true, force: true });
    }
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/looks returns items, total, counts and supports filters/search/sort', async () => {
    const allRes = await request(app).get('/api/looks?pageSize=6&page=1');
    expect(allRes.status).toBe(200);
    expect(allRes.body.items).toHaveLength(6);
    expect(allRes.body.total).toBe(12);
    expect(allRes.body.hasMore).toBe(true);
    expect(allRes.body.counts.all).toBe(12);
    expect(allRes.body.counts.bridal).toBe(4);

    const bridalRes = await request(app).get('/api/looks?category=bridal');
    expect(bridalRes.status).toBe(200);
    expect(bridalRes.body.total).toBe(4);

    const searchRes = await request(app).get('/api/looks?q=velvet');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.items.length).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/looks/:slug returns detail with related looks, or 404 in standard error format', async () => {
    const ok = await request(app).get('/api/looks/soft-rose-kanjeevaram-bride');
    expect(ok.status).toBe(200);
    expect(ok.body.look.title).toBe('Soft rose Kanjeevaram');
    expect(ok.body.related.length).toBeGreaterThan(0);

    const missing = await request(app).get('/api/looks/does-not-exist');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('LOOK_NOT_FOUND');
  });

  it('refuses to publish a look or testimonial without consentConfirmed', async () => {
    await expect(
      LookModel.create({
        slug: 'unconsented-test-look',
        title: 'Unconsented',
        imageLabel: 'Test',
        alt: 'Test',
        categories: ['bridal'],
        occasions: ['Bridal'],
        style: 'Classic',
        finish: 'HD',
        hair: 'Bun',
        note: 'Test',
        published: true,
        consentConfirmed: false,
        createdDate: '2026-12-01',
      }),
    ).rejects.toThrow(/consent/i);

    await expect(
      TestimonialModel.create({
        name: 'Unconsented client',
        occasion: 'Bridal',
        quote: 'Quote',
        published: true,
        consentConfirmed: false,
      }),
    ).rejects.toThrow(/consent/i);
  });

  it('serves seeded services, packages, courses, settings, and omits unconsented testimonials', async () => {
    const [services, packages, courses, testimonials, settings] = await Promise.all([
      request(app).get('/api/services'),
      request(app).get('/api/packages?serviceSlug=bridal'),
      request(app).get('/api/courses'),
      request(app).get('/api/testimonials'),
      request(app).get('/api/settings'),
    ]);

    expect(services.status).toBe(200);
    expect(services.body.items).toHaveLength(19);
    expect(packages.status).toBe(200);
    expect(packages.body.items).toHaveLength(3);
    expect(courses.status).toBe(200);
    expect(courses.body.items).toHaveLength(3);
    expect(testimonials.status).toBe(200);
    expect(testimonials.body.items).toHaveLength(0);
    expect(settings.status).toBe(200);
    expect(settings.body.brand).toBe('Amrita Gupta Makeover Studio');
  });

  it('POST /api/enquiries validates phone, past date, unknown keys and honeypot', async () => {
    const badPhone = await request(app).post('/api/enquiries').send({
      type: 'bridal',
      idempotencyKey: 'test-bad-phone-001',
      occasion: 'Bridal',
      eventDate: formatDateInIndia(10),
      lookIds: [],
      name: 'Meera Nair',
      phone: '12345',
      consent: true,
    });
    expect(badPhone.status).toBe(400);
    expect(badPhone.body.error.code).toBe('VALIDATION_ERROR');
    expect(badPhone.body.error.fields.phone).toBeTruthy();

    const pastDate = await request(app).post('/api/enquiries').send({
      type: 'bridal',
      idempotencyKey: 'test-past-date-001',
      occasion: 'Bridal',
      eventDate: formatDateInIndia(-2),
      lookIds: [],
      name: 'Meera Nair',
      phone: '+91 98765 43210',
      consent: true,
    });
    expect(pastDate.status).toBe(400);
    expect(pastDate.body.error.fields.eventDate).toBeTruthy();

    const unknownKey = await request(app).post('/api/enquiries').send({
      type: 'bridal',
      idempotencyKey: 'test-unknown-001',
      occasion: 'Bridal',
      eventDate: formatDateInIndia(10),
      lookIds: [],
      name: 'Meera Nair',
      phone: '9876543210',
      consent: true,
      extraInjected: 'nope',
    });
    expect(unknownKey.status).toBe(400);
    expect(unknownKey.body.error.code).toBe('VALIDATION_ERROR');

    const honeypot = await request(app).post('/api/enquiries').send({
      type: 'bridal',
      idempotencyKey: 'test-honeypot-001',
      occasion: 'Bridal',
      eventDate: formatDateInIndia(10),
      lookIds: [],
      name: 'Bot',
      phone: '9876543210',
      consent: true,
      website: 'http://spam.example',
    });
    expect(honeypot.status).toBe(400);
  });

  it('POST /api/enquiries persists to MongoDB and deduplicates by idempotencyKey', async () => {
    const payload = {
      type: 'bridal',
      idempotencyKey: 'idem-unique-test-0001',
      occasion: 'Bridal',
      eventDate: formatDateInIndia(25),
      venue: 'Vesu Banquet',
      packageName: 'Signature',
      lookIds: ['soft-rose-kanjeevaram-bride'],
      name: 'Kavya Rao',
      phone: '+91 98765 43210',
      consent: true,
    };

    const first = await request(app).post('/api/enquiries').send(payload);
    expect(first.status).toBe(201);
    expect(first.body.duplicate).toBe(false);
    expect(first.body.whatsappMessage).toContain('Soft rose Kanjeevaram');

    const second = await request(app).post('/api/enquiries').send(payload);
    expect(second.status).toBe(200);
    expect(second.body.duplicate).toBe(true);
    expect(second.body.id).toBe(first.body.id);

    const dbCount = await EnquiryModel.countDocuments({
      idempotencyKey: 'idem-unique-test-0001',
    });
    expect(dbCount).toBe(1);
  });

  it('POST /api/uploads/sign enforces image MIME types and 5 MB limit', async () => {
    const badMime = await request(app).post('/api/uploads/sign').send({
      contentType: 'application/pdf',
      fileSizeBytes: 50000,
    });
    expect(badMime.status).toBe(400);
    expect(badMime.body.error.code).toBe('VALIDATION_ERROR');

    const tooLarge = await request(app).post('/api/uploads/sign').send({
      contentType: 'image/jpeg',
      fileSizeBytes: 6 * 1024 * 1024,
    });
    expect(tooLarge.status).toBe(400);

    const unconfigured = await request(app).post('/api/uploads/sign').send({
      contentType: 'image/webp',
      fileSizeBytes: 1_200_000,
    });
    expect(unconfigured.status).toBe(503);
    expect(unconfigured.body.error.code).toBe('UPLOADS_UNAVAILABLE');
  });
});
