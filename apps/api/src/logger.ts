import pino from 'pino';

/**
 * Redacts PII (phone numbers, auth cookies, enquiry details) so they never appear in logs.
 */
export function createLogger(level: string) {
  return pino({
    level,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers["set-cookie"]',
        'req.body.phone',
        'req.body.whatsapp',
        'req.body.email',
        'req.body.password',
        'req.body.details',
        '*.phone',
        '*.whatsapp',
        '*.password',
        '*.passwordHash',
      ],
      censor: '[REDACTED]',
    },
  });
}
