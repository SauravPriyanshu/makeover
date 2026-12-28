import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPartyPageData } from '@/lib/data';
import { Card } from '@/components/ui';
import { HeadingReveal, PageTransition } from '@/components/motion';
import { ServiceExplorer } from '@/components/discovery/ServiceExplorer';
import { LookCard } from '@/components/portfolio';

export const metadata: Metadata = {
  title: 'Party, makeover, hair & draping',
  description:
    'Polished party glam, personal makeovers, hairstyling, saree draping, and coordinated group bookings.',
};

export default async function PartyPage() {
  const data = await getPartyPageData();

  return (
    <PageTransition>
      <div>
      {/* Crisp airy white intro */}
      <section className="section-studio bg-white">
        <div className="container-studio grid items-end gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-sm font-medium tracking-[0.12em] uppercase text-bronze-deep">
              Party &amp; makeover
            </p>
            <h1>Polished, effortless looks for every celebration</h1>
            <p className="max-w-[54ch] text-base text-espresso-muted sm:text-lg">
              Whether you are attending a reception, hosting a family gathering, or booking hair
              and saree draping for a wedding group, every look stays breathable and true to you.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-5 lg:justify-end">
            <Link
              href="/contact?type=party&occasion=Party"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
            >
              <span>Book party or group</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/find-your-look"
              className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50 focus-visible:outline-2 focus-visible:outline-espresso sm:w-auto"
            >
              Find your look
            </Link>
          </div>
        </div>
      </section>

      {/* Unboxed Service Explorer — desktop crossfading sticky frame, mobile inline */}
      <section className="section-studio">
        <div className="container-studio">
          <ServiceExplorer offerings={data.offerings} />
        </div>
      </section>

      {/* Party looks */}
      <section aria-labelledby="party-looks-heading" className="section-studio bg-sand/50">
        <div className="container-studio space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Inspiration
              </p>
              <HeadingReveal id="party-looks-heading">Party &amp; evening looks</HeadingReveal>
            </div>
            <Link
              href="/portfolio?category=party"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-espresso underline decoration-field-border underline-offset-4 hover:text-bronze-deep"
            >
              <span>View all party looks</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.looks.map((look) => (
              <LookCard key={look.id} look={look} />
            ))}
          </div>

          <Card tone="white" padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl text-espresso">Planning for a group?</h3>
              <p className="text-sm text-espresso-muted">
                Share how many people need makeup, hairstyling, or saree draping and we will map a
                relaxed schedule.
              </p>
            </div>
            <Link
              href="/contact?type=party&occasion=Party"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-espresso px-6 text-sm font-medium text-ivory hover:bg-espresso-hover"
            >
              Enquire for a group
            </Link>
          </Card>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
