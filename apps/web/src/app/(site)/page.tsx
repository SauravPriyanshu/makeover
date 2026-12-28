import Link from 'next/link';
import { getStudioSettings } from '@/lib/data';
import { Card } from '@/components/ui';

/**
 * Milestone 1 placeholder route.
 * The full home page intentionally starts in Milestone 2 after design review.
 */
export default async function PlaceholderHomePage() {
  const settings = await getStudioSettings();

  return (
    <section className="section-studio">
      <div className="container-studio">
        <Card tone="white" padding="lg" elevated className="max-w-2xl space-y-5">
          <p className="text-sm font-medium tracking-[0.08em] uppercase text-rose-deep">
            Milestone 1 · Foundation
          </p>
          <h1>{settings.brand}</h1>
          <p className="text-base text-espresso-muted">
            The monorepo, design tokens, typography, UI primitives, and global layout shell are
            ready for review. The full home page has not been started yet.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/styleguide"
              className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              Open styleguide
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
