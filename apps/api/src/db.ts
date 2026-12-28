import mongoose from 'mongoose';
import type { Logger } from 'pino';

export async function connectDatabase(uri: string, logger?: Logger): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });
  logger?.info('Connected to MongoDB');
  return conn;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
