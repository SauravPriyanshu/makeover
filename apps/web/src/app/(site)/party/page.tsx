import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { getPartyPageData } from '@/lib/data';
import { Card, MediaFrame } from '@/components/ui';
import { LookCard } from '@/components/portfolio';

export const metadata: Metadata = {
  title: 'Party, makeover, hair & draping',
  description:
    'Polished party glam, personal makeovers, hairstyling, saree draping, and coordinated group bookings.',
};

export default async function PartyPage() {
  const data = await getPartyPageData();

  return (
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
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              href="/contact?type=party&occasion=Party"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              <span>Book party or group</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link
              href="/find-your-look"
              className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50 focus-visible:outline-2 focus-visible:outline-espresso"
            >
              Find your look
            </Link>
          </div>
        </div>
      </section>

      {/* Alternating editorial service strips */}
      <section className="section-studio">
        <div className="container-studio space-y-16 md:space-y-24">
          {data.offerings.map((offering, index) => {
            const flip = index % 2 === 1;
            return (
              <div
                key={offering.slug}
                className="grid items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                <div className={flip ? 'md:order-2 md:col-span-5' : 'md:col-span-5'}>
                  <MediaFrame
                    src={offering.image}
                    alt={offering.title}
                    label={offering.imageLabel}
                    aspect={index === 0 ? 'portrait' : 'editorial'}
                    arched={index === 0}
                    sizes="(max-width: 768px) 100vw, 440px"
                    imgClassName="object-top"
                  />
                </div>

                <div
                  className={
                    flip ? 'space-y-5 md:order-1 md:col-span-7' : 'space-y-5 md:col-span-7'
                  }
                >
                  <p className="text-xs font-semibold tracking-[0.1em] uppercase text-bronze-deep tabular-nums">
                    0{index + 1} · Service
                  </p>
                  <h2 className="font-serif">{offering.title}</h2>
                  <p className="max-w-[54ch] text-base text-espresso-muted sm:text-lg">
                    {offering.summary}
                  </p>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {offering.includes.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-espresso">
                        <Check
                          className="h-4 w-4 shrink-0 text-bronze"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <Link
                      href={`/contact?type=party&occasion=${encodeURIComponent(offering.occasionParam)}`}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-espresso hover:text-ivory focus-visible:outline-2 focus-visible:outline-espresso"
                    >
                      <span>Enquire for {offering.title.toLowerCase()}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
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
              <h2 id="party-looks-heading">Party &amp; evening looks</h2>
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
  );
}
