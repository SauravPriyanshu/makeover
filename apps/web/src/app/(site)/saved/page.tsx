import type { Metadata } from 'next';
import { getAllPublishedLooks } from '@/lib/data';
import { PageTransition } from '@/components/motion';
import { SavedBoard } from '@/components/portfolio';

export const metadata: Metadata = {
  title: 'Saved looks',
  description: 'Your personal inspiration board saved on this device.',
};

export default async function SavedLooksPage() {
  const allLooks = await getAllPublishedLooks();

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio space-y-10 md:space-y-12">
        <header className="max-w-2xl space-y-3">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
            Inspiration board
          </p>
          <h1>Saved looks</h1>
          <p className="text-base text-espresso-muted sm:text-lg">
            Shortlist your favourites privately on this device. Share the link or send the whole
            board with your enquiry.
          </p>
        </header>

        <SavedBoard allLooks={allLooks} />
      </div>
      </section>
    </PageTransition>
  );
}
