import { rateLimit } from 'express-rate-limit';
import type { ApiErrorResponse } from '@makeover/shared';

function rateLimitHandler(message: string) {
  return (_req: unknown, res: { status: (code: number) => { json: (body: ApiErrorResponse) => void } }) => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message,
      },
    });
  };
}

export function createRateLimiters(isTest = false) {
  const enquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isTest ? 500 : 12,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: rateLimitHandler(
      'Too many enquiries from this connection. Please wait a few minutes or message us on WhatsApp.',
    ),
  });

  const uploadSignLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isTest ? 500 : 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: rateLimitHandler('Too many upload requests. Please try again shortly.'),
  });

  // Strict failed-login limit: 5 failed attempts per 15 minutes (successful logins do not count).
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: rateLimitHandler(
      'Too many failed sign-in attempts. Please wait 15 minutes before trying again.',
    ),
  });

  return { enquiryLimiter, uploadSignLimiter, loginLimiter };
}
