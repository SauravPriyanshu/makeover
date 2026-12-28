import type { Env } from '../env.js';

/**
 * Best-effort Next.js cache revalidation after an admin content change.
 * Failures are logged silently and never block the artist's save response.
 */
export async function revalidateSitePaths(env: Env, paths: string[]): Promise<void> {
  if (!env.REVALIDATE_SECRET || paths.length === 0) return;

  try {
    await fetch(`${env.WEB_INTERNAL_URL}/internal/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': env.REVALIDATE_SECRET,
      },
      body: JSON.stringify({ paths }),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Web server may be offline in tests/scripts — skip cleanly.
  }
}
