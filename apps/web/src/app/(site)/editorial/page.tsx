import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getEditorialPageData } from '@/lib/data';
import {
  HairlineRule,
  HeadingReveal,
  HorizontalGallery,
  PageTransition,
} from '@/components/motion';

export const metadata: Metadata = {
  title: 'Editorial & fashion',
  description:
    'Editorial, fashion campaign, celebrity, and stage makeup artistry for brands, designers, and productions.',
};

export default async function EditorialPage() {
  const data = await getEditorialPageData();

  return (
    <PageTransition>
      <div>
      {/* High-contrast magazine espresso intro */}
      <section className="section-studio bg-espresso text-ivory">
        <div className="container-studio space-y-12">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <p className="text-sm font-medium tracking-[0.14em] uppercase text-bronze">
                Editorial · Fashion · Celebrity · Stage
              </p>
              <h1 className="text-ivory">Beauty directed for lens, light, and movement</h1>
              <p className="max-w-[54ch] text-base text-ivory/85 sm:text-lg">
                Clean texture, quiet precision, and reliable on-set pacing for lookbooks, jewellery
                campaigns, press appearances, and live stage productions.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact?type=editorial&occasion=Editorial"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-ivory px-7 text-sm font-medium text-espresso transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze sm:w-auto"
              >
                <span>Discuss a shoot</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <HairlineRule className="w-full bg-bronze/30" />
          <div className="grid gap-6 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {data.pillars.map((pillar, idx) => (
              <div key={pillar.slug} className="space-y-2">
                <p className="text-xs font-medium tracking-[0.08em] text-bronze tabular-nums">
                  0{idx + 1}
                </p>
                <h2 className="font-serif text-[1.75rem] leading-tight text-ivory">
                  {pillar.title}
                </h2>
                <p className="text-sm leading-relaxed text-ivory/80">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Horizontal scrolling gallery (GSAP ScrollTrigger on desktop, swipe on mobile) */}
      <section aria-labelledby="editorial-gallery-heading" className="bg-espresso pb-16 pt-4 text-ivory md:pb-24">
        <div className="container-studio space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-bronze/25 pt-8">
            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-bronze">
                Selected frames
              </p>
              <HeadingReveal id="editorial-gallery-heading" className="text-ivory">
                Campaign &amp; stage gallery
              </HeadingReveal>
            </div>
            <Link
              href="/portfolio?category=editorial"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-bronze underline decoration-bronze/60 underline-offset-4 hover:text-ivory hover:decoration-ivory"
            >
              <span>Filter editorial in portfolio</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <HorizontalGallery items={data.gallery} />
        </div>
      </section>

      {/* Production credits & shoot brief band */}
      <section aria-labelledby="editorial-credits-heading" className="section-studio bg-ivory">
        <div className="container-studio grid gap-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Collaborations
            </p>
            <HeadingReveal id="editorial-credits-heading">Credits &amp; creative teams</HeadingReveal>
            <p className="max-w-[44ch] text-base text-espresso-muted">
              Sample credit slots shown below for layout preview. Real photographer, stylist, and
              brand credits are added alongside approved imagery.
            </p>
          </div>

          <div className="lg:col-span-7">
            <dl className="divide-y divide-sand border-y border-sand">
              {data.credits.map((credit) => (
                <div
                  key={credit.id}
                  className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <dt className="text-xs font-semibold tracking-[0.08em] uppercase text-bronze-deep sm:col-span-3">
                    {credit.role}
                  </dt>
                  <dd className="text-base font-medium text-espresso sm:col-span-4">
                    {credit.name}
                  </dd>
                  <dd className="text-sm text-espresso-muted sm:col-span-5 sm:text-right">
                    {credit.project}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact?type=editorial&occasion=Editorial"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover"
              >
                <span>Discuss a shoot</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50"
              >
                About the artist
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
