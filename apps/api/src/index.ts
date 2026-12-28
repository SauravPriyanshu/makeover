import { loadEnv } from './env.js';
import { connectDatabase, disconnectDatabase } from './db.js';
import { createApp } from './app.js';

async function main(): Promise<void> {
  const env = loadEnv();
  const { app, logger } = createApp(env);

  await connectDatabase(env.MONGODB_URI, logger);

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'API server listening');
  });

  function shutdown(signal: string): void {
    logger.info({ signal }, 'Shutting down API server');
    server.close(() => {
      void disconnectDatabase().finally(() => {
        process.exit(0);
      });
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('Failed to start API server:', err);
  process.exit(1);
});
