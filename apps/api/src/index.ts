import { loadEnv } from './env.js';
import { createApp } from './app.js';

const env = loadEnv();
const { app, logger } = createApp(env);

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'API server listening');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutting down API server');
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
