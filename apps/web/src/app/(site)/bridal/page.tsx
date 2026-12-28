import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getBridalPageData } from '@/lib/data';
import { Accordion, Card } from '@/components/ui';
import {
  HairlineRule,
  HeadingReveal,
  ImageFrame,
  PageTransition,
  Reveal,
} from '@/components/motion';
import { BridalShowcase } from '@/components/discovery/BridalShowcase';

export const metadata: Metadata = {
  title: 'Bridal makeup',
  description:
    'Ceremonial, skin-first bridal makeup across muhurtham, engagement, reception, haldi, mehendi, and sangeet.',
};

export default async function BridalPage() {
  const data = await getBridalPageData();

  return (
    <PageTransition>
      <div>
      {/* Ceremonial warm hero */}
      <section className="section-studio bg-sand/55">
        <div className="container-studio grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-sm font-medium tracking-[0.12em] uppercase text-bronze-deep">
              Bridal artistry
            </p>
            <h1>Calm, enduring beauty for every wedding moment</h1>
            <HairlineRule />
            <p className="max-w-[52ch] text-base text-espresso-muted sm:text-lg">
              From dawn muhurtham silks to late-night receptions, each look is crafted around your
              features, climate, and comfort — luminous up close and effortless in photographs.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact?type=bridal&occasion=Bridal"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
              >
                <span>Enquire for bridal dates</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <a
                href="#packages"
                className="inline-flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] border border-espresso px-7 text-sm font-medium text-espresso transition-colors hover:bg-espresso hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
              >
                Compare packages
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[360px] lg:col-span-5 lg:ml-auto lg:max-w-[400px]">
            <Reveal>
              <ImageFrame
                src="/images/after-bridal-1.png"
                alt="Signature skin-first Indian bridal portrait"
                label="Bridal hero portrait"
                aspect="portrait"
                arched
                priority
                sizes="(max-width: 1024px) 360px, 400px"
                className="shadow-[var(--shadow-soft)]"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Occasion chips, looks & package comparison */}
      <section className="section-studio">
        <div className="container-studio">
          <BridalShowcase
            occasions={data.occasions}
            packages={data.packages}
            looks={data.looks}
          />
        </div>
      </section>

      {/* Trial, travel & cancellation terms */}
      <section aria-labelledby="bridal-terms-heading" className="section-studio bg-white">
        <div className="container-studio grid gap-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              What to expect
            </p>
            <HeadingReveal id="bridal-terms-heading">Trial, travel &amp; booking terms</HeadingReveal>
            <p className="text-base text-espresso-muted">
              Clear, unhurried policies shared upfront so wedding planning stays calm.
            </p>
          </div>
          <div className="lg:col-span-8">
            <Card tone="ivory" padding="lg">
              <Accordion
                defaultOpenIds={[data.terms[0]?.id ?? '']}
                items={data.terms.map((t) => ({
                  id: t.id,
                  title: t.title,
                  content: t.content,
                }))}
              />
            </Card>
          </div>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
