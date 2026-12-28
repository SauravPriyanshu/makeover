import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import type { HealthResponse } from '@makeover/shared';
import type { Env } from './env.js';
import { createLogger } from './logger.js';
import { createErrorHandler, notFoundHandler } from './errors.js';
import { createPublicRouter } from './routes/public.routes.js';
import { createAdminRouter } from './routes/admin.routes.js';

export function createApp(env: Env): { app: Express; logger: Logger } {
  const logger = createLogger(env.LOG_LEVEL);
  const app = express();

  // Exact reverse-proxy hop count prevents X-Forwarded-For spoofing on rate limits.
  app.set('trust proxy', env.TRUST_PROXY);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === '/api/health',
      },
    }),
  );

  app.get('/api/health', (_req, res) => {
    const body: HealthResponse = {
      status: 'ok',
      service: 'amrita-gupta-api',
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(body);
  });

  app.use('/api/admin', createAdminRouter(env));
  app.use('/api', createPublicRouter(env));

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return { app, logger };
}
