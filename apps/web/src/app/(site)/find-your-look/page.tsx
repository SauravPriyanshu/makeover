import type { Metadata } from 'next';
import { getAllPublishedLooks, getFindYourLookOptions } from '@/lib/data';
import { PageTransition } from '@/components/motion';
import { FindYourLook } from '@/components/discovery/FindYourLook';

export const metadata: Metadata = {
  title: 'Find your look',
  description:
    'Filter by occasion, style, finish, and hair direction to discover matching looks and prefill your enquiry.',
};

export default async function FindYourLookPage() {
  const [looks, options] = await Promise.all([
    getAllPublishedLooks(),
    getFindYourLookOptions(),
  ]);

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio space-y-10 md:space-y-12">
        <header className="max-w-2xl space-y-3">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
            Find your look
          </p>
          <h1>Start with how you want to feel</h1>
          <p className="text-base text-espresso-muted sm:text-lg">
            Choose an occasion, style mood, skin finish, and hair direction to see matching studio
            looks—plain filtering, no guesswork.
          </p>
        </header>

        <FindYourLook looks={looks} options={options} />
      </div>
      </section>
    </PageTransition>
  );
}
