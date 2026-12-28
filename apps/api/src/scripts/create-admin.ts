import argon2 from 'argon2';
import { z } from 'zod';
import { connectDatabase, disconnectDatabase } from '../db.js';
import { loadEnv } from '../env.js';
import { AdminModel, SessionModel } from '../models/index.js';

const inputSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
});

/**
 * Creates a new admin account or resets an existing admin's password.
 * Resetting a password also revokes all active sessions for that account.
 */
async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL ?? process.argv[2];
  const password = process.env.ADMIN_PASSWORD ?? process.argv[3];

  const parsed = inputSchema.safeParse({ email, password });
  if (!parsed.success) {
    console.error(
      'Usage: ADMIN_EMAIL=you@studio.com ADMIN_PASSWORD=strongpassword pnpm --filter @makeover/api create-admin',
    );
    console.error('No default password exists. Pass an explicit email and 8+ char password.');
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
  }

  const env = loadEnv();
  await connectDatabase(env.MONGODB_URI);
  const passwordHash = await argon2.hash(parsed.data.password, { type: argon2.argon2id });

  const existing = await AdminModel.findOne({ email: parsed.data.email }).lean();
  const doc = await AdminModel.findOneAndUpdate(
    { email: parsed.data.email },
    { $set: { email: parsed.data.email, passwordHash } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  ).lean();

  if (existing && doc) {
    const revoked = await SessionModel.deleteMany({ adminId: doc._id });
    console.log(
      `Password reset for ${parsed.data.email}. Revoked ${revoked.deletedCount ?? 0} existing session(s).`,
    );
  } else {
    console.log(`Admin account created for ${parsed.data.email}.`);
  }
}

main()
  .catch((err) => {
    console.error('Failed to create/reset admin:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
