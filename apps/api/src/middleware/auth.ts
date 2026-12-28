import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { Env } from '../env.js';
import { AppError } from '../errors.js';

export const ADMIN_COOKIE_NAME = 'aanya_admin_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface AdminSessionPayload {
  sub: string;
  email: string;
  exp: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function sign(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function createSessionToken(adminId: string, email: string, secret: string): string {
  const payload: AdminSessionPayload = {
    sub: adminId,
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = sign(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): AdminSessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = sign(encoded, secret);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded)) as AdminSessionPayload;
    if (!payload.sub || !payload.email || typeof payload.exp !== 'number') return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

export function setAdminSessionCookie(res: Response, token: string, env: Env): void {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearAdminSessionCookie(res: Response, env: Env): void {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });
}

export interface AuthedRequest extends Request {
  admin?: AdminSessionPayload;
}

export function createRequireAdmin(env: Env) {
  return (req: AuthedRequest, _res: Response, next: NextFunction): void => {
    const cookies = parseCookieHeader(req.headers.cookie);
    const token = cookies[ADMIN_COOKIE_NAME];
    if (!token) {
      next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
      return;
    }
    const payload = verifySessionToken(token, env.SESSION_SECRET);
    if (!payload) {
      next(new AppError(401, 'UNAUTHORIZED', 'Your session has expired. Please sign in again.'));
      return;
    }
    req.admin = payload;
    next();
  };
}

/**
 * Checks Origin header on state-changing admin requests to block cross-site CSRF attempts.
 */
export function createOriginGuard(env: Env) {
  const allowed = new Set(
    env.ALLOWED_ORIGINS.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      next();
      return;
    }
    const origin = req.headers.origin;
    // Allow non-browser CLI/Supertest requests without an Origin header.
    if (!origin) {
      next();
      return;
    }
    if (allowed.has(origin)) {
      next();
      return;
    }
    // Also allow same-origin host match behind Next.js proxy rewrites.
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    if (host) {
      try {
        const originUrl = new URL(origin);
        if (originUrl.host === String(host)) {
          next();
          return;
        }
      } catch {
        // Fall through to 403
      }
    }
    next(new AppError(403, 'INVALID_ORIGIN', 'Request origin is not allowed.'));
  };
}
