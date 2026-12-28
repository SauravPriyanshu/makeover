import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

/**
 * Internal webhook called by Express after an admin edit to purge Next.js cache.
 * Lives under /internal/* so it never collides with the /api/* rewrite proxy.
 */
export async function POST(request: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET;
  const providedSecret = request.headers.get('x-revalidate-secret');

  if (!configuredSecret || !providedSecret) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Forbidden.' } }, { status: 401 });
  }

  const a = Buffer.from(configuredSecret, 'utf8');
  const b = Buffer.from(providedSecret, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Forbidden.' } }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { paths?: unknown };
    const paths = Array.isArray(body.paths)
      ? body.paths.filter((p): p is string => typeof p === 'string' && p.startsWith('/'))
      : [];

    for (const p of paths) {
      revalidatePath(p);
    }

    return NextResponse.json({ revalidated: paths });
  } catch {
    return NextResponse.json(
      { error: { code: 'BAD_REQUEST', message: 'Invalid JSON payload.' } },
      { status: 400 },
    );
  }
}
