import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { Env } from '../env.js';
import { AppError } from '../errors.js';
import { SessionModel } from '../models/index.js';

export const ADMIN_COOKIE_NAME = 'aanya_admin_session';
export const REMEMBER_ME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const BROWSER_SESSION_SERVER_TTL_MS = 24 * 60 * 60 * 1000; // 24h cap for non-persistent sessions

export interface AdminSessionContext {
  sessionId: string;
  adminId: string;
  email: string;
  rememberMe: boolean;
  expiresAt: Date;
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createDbSession(params: {
  adminId: string;
  email: string;
  rememberMe: boolean;
}): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const ttlMs = params.rememberMe ? REMEMBER_ME_MS : BROWSER_SESSION_SERVER_TTL_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  const created = await SessionModel.create({
    tokenHash,
    adminId: params.adminId,
    email: params.email,
    rememberMe: params.rememberMe,
    expiresAt,
  });

  return { token, expiresAt, sessionId: String(created._id) };
}

export async function revokeDbSessionByToken(token: string | undefined): Promise<void> {
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  await SessionModel.deleteOne({ tokenHash });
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

export function setAdminSessionCookie(
  res: Response,
  token: string,
  env: Env,
  rememberMe: boolean,
): void {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
    // Persistent 30-day cookie when "Keep me signed in" is checked; otherwise session cookie (ends with browser).
    ...(rememberMe ? { maxAge: REMEMBER_ME_MS } : {}),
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
  admin?: AdminSessionContext;
}

export function createRequireAdmin() {
  return async (req: AuthedRequest, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const cookies = parseCookieHeader(req.headers.cookie);
      const token = cookies[ADMIN_COOKIE_NAME];
      if (!token) {
        next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
        return;
      }

      const tokenHash = hashSessionToken(token);
      const session = await SessionModel.findOne({ tokenHash }).lean();
      if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
        if (session) {
          await SessionModel.deleteOne({ _id: session._id });
        }
        next(new AppError(401, 'SESSION_EXPIRED', 'Your session has expired. Please sign in again.'));
        return;
      }

      req.admin = {
        sessionId: String(session._id),
        adminId: String(session.adminId),
        email: session.email,
        rememberMe: Boolean(session.rememberMe),
        expiresAt: new Date(session.expiresAt),
      };
      next();
    } catch (err) {
      next(err);
    }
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
    if (!origin) {
      next();
      return;
    }
    if (allowed.has(origin)) {
      next();
      return;
    }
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
