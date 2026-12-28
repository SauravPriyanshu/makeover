import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import argon2 from 'argon2';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../db.js';
import {
  AdminModel,
  EnquiryModel,
  LookModel,
  SessionModel,
  TestimonialModel,
} from '../models/index.js';
import { runSeed } from '../scripts/seed.js';

const MONGOD_BIN = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
const TEST_PORT = 27095;

const PROTECTED_ADMIN_ENDPOINTS: Array<{ method: 'get' | 'post' | 'patch' | 'put' | 'delete'; path: string }> = [
  { method: 'get', path: '/api/admin/me' },
  { method: 'post', path: '/api/admin/change-password' },
  { method: 'post', path: '/api/admin/uploads/sign' },
  { method: 'get', path: '/api/admin/looks' },
  { method: 'post', path: '/api/admin/looks' },
  { method: 'patch', path: '/api/admin/looks/000000000000000000000001' },
  { method: 'delete', path: '/api/admin/looks/000000000000000000000001' },
  { method: 'get', path: '/api/admin/services' },
  { method: 'patch', path: '/api/admin/services/000000000000000000000001' },
  { method: 'get', path: '/api/admin/packages' },
  { method: 'patch', path: '/api/admin/packages/000000000000000000000001' },
  { method: 'get', path: '/api/admin/courses' },
  { method: 'post', path: '/api/admin/courses' },
  { method: 'patch', path: '/api/admin/courses/000000000000000000000001' },
  { method: 'delete', path: '/api/admin/courses/000000000000000000000001' },
  { method: 'get', path: '/api/admin/testimonials' },
  { method: 'post', path: '/api/admin/testimonials' },
  { method: 'patch', path: '/api/admin/testimonials/000000000000000000000001' },
  { method: 'delete', path: '/api/admin/testimonials/000000000000000000000001' },
  { method: 'get', path: '/api/admin/enquiries' },
  { method: 'patch', path: '/api/admin/enquiries/000000000000000000000001' },
  { method: 'delete', path: '/api/admin/enquiries/000000000000000000000001' },
  { method: 'get', path: '/api/admin/settings' },
  { method: 'put', path: '/api/admin/settings' },
];

describe('Admin API auth, DB sessions, rate limits, CSRF, consent & CRUD', () => {
  let mongodProc: ChildProcess | null = null;
  let tempDbPath = '';
  let mongoUri = '';
  let app: ReturnType<typeof createApp>['app'];

  beforeAll(async () => {
    mongoUri = `mongodb://127.0.0.1:${TEST_PORT}/makeover_admin_test`;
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
    await AdminModel.create({ email: 'amrita@studio.example', passwordHash });

    app = createApp({
      NODE_ENV: 'test',
      PORT: 0,
      LOG_LEVEL: 'silent',
      TRUST_PROXY: 0,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      MONGODB_URI: mongoUri,
      SESSION_SECRET: 'test-session-secret-key-123456',
      WEB_INTERNAL_URL: 'http://127.0.0.1:3000',
      CLOUDINARY_UPLOAD_FOLDER: 'amrita-gupta-studio/test',
    }).app;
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

  it('every admin API route except login/logout returns 401 without a session', async () => {
    for (const endpoint of PROTECTED_ADMIN_ENDPOINTS) {
      const res = await request(app)[endpoint.method](endpoint.path).send({});
      expect(res.status, `${endpoint.method.toUpperCase()} ${endpoint.path}`).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    }
  });

  it('blocks foreign Origin on write routes with 403', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'amrita@studio.example', password: 'wrong' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('INVALID_ORIGIN');
  });

  it('supports 30-day persistent cookie vs browser-session cookie, and DB sign-out revocation', async () => {
    // 1. rememberMe: false -> NO Max-Age (session cookie ends with browser)
    const shortRes = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!', rememberMe: false });
    expect(shortRes.status).toBe(200);
    const shortCookie = String(shortRes.headers['set-cookie']?.[0] ?? '');
    expect(shortCookie).toContain('HttpOnly');
    expect(shortCookie).toContain('SameSite=Lax');
    expect(shortCookie).not.toMatch(/Max-Age=/i);

    // 2. rememberMe: true -> 30-day Max-Age (2592000 seconds)
    const longRes = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!', rememberMe: true });
    expect(longRes.status).toBe(200);
    const longCookie = String(longRes.headers['set-cookie']?.[0] ?? '');
    expect(longCookie).toContain('Max-Age=2592000');

    // 3. Replaying cookie works before logout, then returns 401 AFTER logout deletes DB session
    const rawPair = longCookie.split(';')[0] ?? '';
    const beforeLogout = await request(app).get('/api/admin/me').set('Cookie', rawPair);
    expect(beforeLogout.status).toBe(200);

    await request(app).post('/api/admin/logout').set('Cookie', rawPair);

    const afterLogout = await request(app).get('/api/admin/me').set('Cookie', rawPair);
    expect(afterLogout.status).toBe(401);
  });

  it('rejects expired sessions stored in MongoDB', async () => {
    const loginRes = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!' });
    const rawPair = String(loginRes.headers['set-cookie']?.[0] ?? '').split(';')[0] ?? '';

    await SessionModel.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 10_000) } });

    const res = await request(app).get('/api/admin/me').set('Cookie', rawPair);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('SESSION_EXPIRED');
  });

  it('change-password keeps current session active and signs out other devices', async () => {
    const deviceA = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!' });
    const cookieA = String(deviceA.headers['set-cookie']?.[0] ?? '').split(';')[0] ?? '';

    const deviceB = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!' });
    const cookieB = String(deviceB.headers['set-cookie']?.[0] ?? '').split(';')[0] ?? '';

    const changed = await request(app)
      .post('/api/admin/change-password')
      .set('Cookie', cookieA)
      .send({ currentPassword: 'StudioPass123!', newPassword: 'NewStrongPassword9!' });
    expect(changed.status).toBe(200);
    expect(changed.body.signedOutOtherDevices).toBeGreaterThanOrEqual(1);

    // Device A stays signed in
    expect((await request(app).get('/api/admin/me').set('Cookie', cookieA)).status).toBe(200);
    // Device B is revoked
    expect((await request(app).get('/api/admin/me').set('Cookie', cookieB)).status).toBe(401);

    // Restore original password for subsequent tests
    await request(app)
      .post('/api/admin/change-password')
      .set('Cookie', cookieA)
      .send({ currentPassword: 'NewStrongPassword9!', newPassword: 'StudioPass123!' });
  });

  it('refuses publishing looks/testimonials without consent and handles CRUD', async () => {
    const loginRes = await request(app)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'StudioPass123!' });
    const cookie = String(loginRes.headers['set-cookie']?.[0] ?? '').split(';')[0] ?? '';

    const denied = await request(app).post('/api/admin/looks').set('Cookie', cookie).send({
      title: 'No Consent Look',
      categories: ['bridal'],
      occasions: ['Bridal'],
      note: 'Testing consent guard.',
      consentConfirmed: false,
      published: true,
    });
    expect(denied.status).toBe(400);
    expect(denied.body.error.code).toBe('CONSENT_REQUIRED');

    const created = await request(app).post('/api/admin/looks').set('Cookie', cookie).send({
      title: 'Temple Silk Bridal Test',
      categories: ['bridal'],
      occasions: ['Bridal'],
      note: 'Added from admin panel.',
      consentConfirmed: true,
      published: true,
    });
    expect(created.status).toBe(201);
    await LookModel.findByIdAndDelete(created.body.item._id);

    const enq = await EnquiryModel.create({
      type: 'bridal',
      details: { name: 'Test Bride', phone: '9876543210', occasion: 'Bridal', eventDate: '2027-02-14' },
      status: 'new',
      consentAt: new Date(),
      idempotencyKey: 'admin-enq-test-2',
    });
    expect(
      (await request(app).patch(`/api/admin/enquiries/${enq._id}`).set('Cookie', cookie).send({ status: 'contacted' })).status,
    ).toBe(200);
    expect((await request(app).delete(`/api/admin/enquiries/${enq._id}`).set('Cookie', cookie)).status).toBe(200);

    const badTesti = await request(app).post('/api/admin/testimonials').set('Cookie', cookie).send({
      name: 'Client A',
      occasion: 'Bridal',
      quote: 'Loved the look!',
      consentConfirmed: false,
      published: true,
    });
    expect(badTesti.status).toBe(400);
    await TestimonialModel.deleteMany({ name: 'Client A' });

    // Course create -> edit -> hide -> delete
    const createdCourse = await request(app).post('/api/admin/courses').set('Cookie', cookie).send({
      title: 'Bridal Hair Lab',
      level: 'Intermediate',
      duration: '3 days',
      fee: 15000,
      summary: 'Hands-on classic and modern bridal hairstyling.',
      highlights: ['Small batch', 'Live model'],
      syllabus: ['Prep', 'Pinning'],
      published: true,
    });
    expect(createdCourse.status).toBe(201);
    const courseId = createdCourse.body.item._id as string;
    const courseSlug = createdCourse.body.item.slug as string;

    const pubVisible = await request(app).get('/api/courses');
    expect(pubVisible.status).toBe(200);
    expect(pubVisible.body.items.some((c: { slug: string }) => c.slug === courseSlug)).toBe(true);

    const patchedCourse = await request(app)
      .patch(`/api/admin/courses/${courseId}`)
      .set('Cookie', cookie)
      .send({ title: 'Bridal Hair Lab Pro', fee: 18000, published: false });
    expect(patchedCourse.status).toBe(200);
    expect(patchedCourse.body.item.title).toBe('Bridal Hair Lab Pro');

    const pubHidden = await request(app).get('/api/courses');
    expect(pubHidden.body.items.some((c: { slug: string }) => c.slug === courseSlug)).toBe(false);

    expect((await request(app).delete(`/api/admin/courses/${courseId}`).set('Cookie', cookie)).status).toBe(200);
    expect((await request(app).delete(`/api/admin/courses/${courseId}`).set('Cookie', cookie)).status).toBe(404);
  });

  it('limits failed logins to 5 per 15 minutes with the same general error message', async () => {
    const freshApp = createApp({
      NODE_ENV: 'test',
      PORT: 0,
      LOG_LEVEL: 'silent',
      TRUST_PROXY: 0,
      ALLOWED_ORIGINS: 'http://localhost:3000',
      MONGODB_URI: mongoUri,
      SESSION_SECRET: 'test-session-secret-key-123456',
      WEB_INTERNAL_URL: 'http://127.0.0.1:3000',
      CLOUDINARY_UPLOAD_FOLDER: 'amrita-gupta-studio/test',
    }).app;

    const wrongEmail = await request(freshApp)
      .post('/api/admin/login')
      .send({ email: 'nobody@studio.example', password: 'wrong' });
    expect(wrongEmail.status).toBe(401);

    const wrongPass = await request(freshApp)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'wrong' });
    expect(wrongPass.status).toBe(401);
    expect(wrongEmail.body.error.message).toBe(wrongPass.body.error.message);

    // Attempts 3, 4, 5 fail with 401
    for (let i = 0; i < 3; i++) {
      const r = await request(freshApp)
        .post('/api/admin/login')
        .send({ email: 'amrita@studio.example', password: 'wrong' });
      expect(r.status).toBe(401);
    }

    // Attempt 6 is blocked with 429 RATE_LIMITED
    const blocked = await request(freshApp)
      .post('/api/admin/login')
      .send({ email: 'amrita@studio.example', password: 'wrong' });
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });
});
