import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import argon2 from 'argon2';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../db.js';
import { AdminModel, EnquiryModel, LookModel, TestimonialModel } from '../models/index.js';
import { runSeed } from '../scripts/seed.js';

const MONGOD_BIN = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
const TEST_PORT = 27095;

describe('Admin API auth, CSRF, consent guards & CRUD', () => {
  let mongodProc: ChildProcess | null = null;
  let tempDbPath = '';
  let app: ReturnType<typeof createApp>['app'];
  let agent: ReturnType<typeof request.agent>;

  beforeAll(async () => {
    const mongoUri = `mongodb://127.0.0.1:${TEST_PORT}/makeover_admin_test`;
    tempDbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'makeover-admin-mongo-'));
    mongodProc = spawn(
      MONGOD_BIN,
      ['--dbpath', tempDbPath, '--port', String(TEST_PORT), '--bind_ip', '127.0.0.1', '--quiet'],
      { stdio: 'ignore' },
    );
    await new Promise((r) => setTimeout(r, 1500));

    await connectDatabase(mongoUri);
    await runSeed();

    const passwordHash = await argon2.hash('StudioPass123!', { type: argon2.argon2id });
    await AdminModel.create({ email: 'aanya@studio.example', passwordHash });

    const built = createApp({
      NODE_ENV: 'test',
      PORT: 0,
      LOG_LEVEL: 'silent',
      TRUST_PROXY: 0,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      MONGODB_URI: mongoUri,
      SESSION_SECRET: 'test-session-secret-key-123456',
      WEB_INTERNAL_URL: 'http://127.0.0.1:3000',
      CLOUDINARY_UPLOAD_FOLDER: 'aanya-rao-studio/test',
    });
    app = built.app;
    agent = request.agent(app);
  }, 30_000);

  afterAll(async () => {
    await disconnectDatabase();
    if (mongodProc) {
      mongodProc.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 400));
    }
    if (tempDbPath) {
      fs.rmSync(tempDbPath, { recursive: true, force: true });
    }
  });

  it('rejects unauthenticated requests to admin routes with 401', async () => {
    const res = await request(app).get('/api/admin/looks');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('blocks foreign Origin on write routes with 403', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'aanya@studio.example', password: 'wrong' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('INVALID_ORIGIN');
  });

  it('rejects invalid password and sets httpOnly SameSite cookie on valid login', async () => {
    const bad = await request(app)
      .post('/api/admin/login')
      .send({ email: 'aanya@studio.example', password: 'wrong' });
    expect(bad.status).toBe(401);

    const ok = await agent
      .post('/api/admin/login')
      .send({ email: 'aanya@studio.example', password: 'StudioPass123!' });
    expect(ok.status).toBe(200);
    expect(ok.body.email).toBe('aanya@studio.example');

    const cookie = String(ok.headers['set-cookie']?.[0] ?? '');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');

    const me = await agent.get('/api/admin/me');
    expect(me.status).toBe(200);
    expect(me.body.email).toBe('aanya@studio.example');
  });

  it('refuses publishing a look without consent, then publishes with consent and shows live on /api/looks', async () => {
    const denied = await agent.post('/api/admin/looks').send({
      title: 'No Consent Look',
      categories: ['bridal'],
      occasions: ['Bridal'],
      note: 'Testing consent guard.',
      consentConfirmed: false,
      published: true,
    });
    expect(denied.status).toBe(400);
    expect(denied.body.error.code).toBe('CONSENT_REQUIRED');

    const created = await agent.post('/api/admin/looks').send({
      title: 'Temple Silk Bridal Test',
      categories: ['bridal'],
      occasions: ['Bridal'],
      style: 'Traditional',
      finish: 'Luminous HD',
      hair: 'Gajra bun',
      note: 'Added from admin panel without touching code.',
      consentConfirmed: true,
      published: true,
    });
    expect(created.status).toBe(201);
    const slug = created.body.item.slug as string;

    const live = await request(app).get(`/api/looks/${slug}`);
    expect(live.status).toBe(200);
    expect(live.body.look.title).toBe('Temple Silk Bridal Test');

    await LookModel.findByIdAndDelete(created.body.item._id);
  });

  it('updates enquiry status and deletes enquiry cleanly', async () => {
    const doc = await EnquiryModel.create({
      type: 'bridal',
      details: { name: 'Test Bride', phone: '9876543210', occasion: 'Bridal', eventDate: '2027-02-14' },
      status: 'new',
      consentAt: new Date(),
      idempotencyKey: 'admin-enq-test-1',
    });

    const patched = await agent
      .patch(`/api/admin/enquiries/${doc._id}`)
      .send({ status: 'contacted' });
    expect(patched.status).toBe(200);
    expect(patched.body.item.status).toBe('contacted');

    const removed = await agent.delete(`/api/admin/enquiries/${doc._id}`);
    expect(removed.status).toBe(200);
    expect(await EnquiryModel.findById(doc._id)).toBeNull();
  });

  it('enforces testimonial consent guard and supports CRUD', async () => {
    const bad = await agent.post('/api/admin/testimonials').send({
      name: 'Client A',
      occasion: 'Bridal',
      quote: 'Loved the look!',
      consentConfirmed: false,
      published: true,
    });
    expect(bad.status).toBe(400);

    const good = await agent.post('/api/admin/testimonials').send({
      name: 'Client A',
      occasion: 'Bridal',
      quote: 'Loved how calm and skin-like the finish felt!',
      consentConfirmed: true,
      published: true,
    });
    expect(good.status).toBe(201);
    await TestimonialModel.findByIdAndDelete(good.body.item._id);
  });
});
