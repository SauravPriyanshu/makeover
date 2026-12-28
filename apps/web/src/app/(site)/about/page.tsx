import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAboutPageData, getStudioSettings } from '@/lib/data';
import { Card } from '@/components/ui';
import {
  HairlineRule,
  HeadingReveal,
  ImageFrame,
  PageTransition,
  Parallax,
  Reveal,
} from '@/components/motion';

export const metadata: Metadata = {
  title: 'About',
  description:
    'The story, training, philosophy, and calm studio approach behind Amrita Gupta Makeover Studio.',
};

export default async function AboutPage() {
  const [settings, data] = await Promise.all([getStudioSettings(), getAboutPageData()]);

  return (
    <PageTransition>
      <div>
      {/* Intimate story intro */}
      <section className="section-studio">
        <div className="container-studio grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="mx-auto w-full max-w-[360px] lg:col-span-5 lg:mx-0">
            <Parallax className="frame-arch shadow-[var(--shadow-soft)]">
              <ImageFrame
                src="/images/about-artist.png"
                alt={`Artist portrait for ${settings.brand}`}
                label="Artist portrait"
                aspect="portrait"
                arched
                priority
                sizes="(max-width: 1024px) 360px, 440px"
              />
            </Parallax>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <p className="micro-label font-medium text-bronze-deep">
              About the studio
            </p>
            <h1>Unhurried, skin-first artistry rooted in listening</h1>
            <HairlineRule />
            <div className="space-y-4 text-base leading-relaxed text-espresso-muted sm:text-lg">
              {data.story.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/portfolio"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover"
              >
                <span>Explore the looks</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 text-sm font-medium text-espresso transition-colors hover:bg-sand/50"
              >
                Book your date
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Training & philosophy */}
      <section className="section-studio bg-white">
        <div className="container-studio grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Training
              </p>
              <HeadingReveal>Crafted through discipline &amp; daylight</HeadingReveal>
            </div>

            <ol className="divide-y divide-sand border-y border-sand">
              {data.training.map((step) => (
                <li key={step.title} className="space-y-1 py-5">
                  <p className="text-xs font-semibold tracking-[0.08em] uppercase text-bronze-deep">
                    {step.period}
                  </p>
                  <p className="font-serif text-2xl text-espresso">{step.title}</p>
                  <p className="text-sm text-espresso-muted">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
                Style philosophy
              </p>
              <HeadingReveal>Three quiet principles</HeadingReveal>
            </div>

            <div className="space-y-4">
              {data.principles.map((p, idx) => (
                <Card key={p.title} tone="ivory" padding="md" className="space-y-1.5">
                  <p className="text-xs font-medium tracking-[0.08em] uppercase text-bronze-deep tabular-nums">
                    0{idx + 1}
                  </p>
                  <h3 className="font-serif text-2xl text-espresso">{p.title}</h3>
                  <p className="text-sm text-espresso-muted">{p.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Behind the chair */}
      <section aria-labelledby="behind-chair-heading" className="section-studio bg-ivory">
        <div className="container-studio space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Behind the chair
            </p>
            <HeadingReveal id="behind-chair-heading">How every morning feels</HeadingReveal>
          </div>

          {/* Deliberate overlapping magazine layout on md+; clean stack on phones */}
          <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-x-6 md:gap-y-0">
            {data.behindTheChair.map((frame, index) => {
              const isMorning = frame.image?.includes('studio-morning');
              const isDetail = frame.image?.includes('finishing-detail');
              const layoutClass =
                index === 0
                  ? 'md:col-span-7 md:row-start-1'
                  : index === 1
                    ? 'md:col-span-7 md:col-start-2 md:row-start-2 md:mt-12 lg:-mt-16'
                    : 'md:col-span-5 md:col-start-8 md:row-start-1 md:-ml-14 md:mt-20 md:z-10 lg:col-span-4 lg:col-start-9 lg:-ml-20 lg:mt-24';
              const inner = (
                <ImageFrame
                  src={frame.image}
                  alt={frame.label}
                  label={frame.label}
                  aspect={frame.aspect}
                  arched={frame.arched}
                  sizes={index === 2 ? '(max-width: 768px) 100vw, 380px' : '(max-width: 768px) 100vw, 680px'}
                />
              );

              return (
                <figure key={frame.id} className={`space-y-3 ${layoutClass}`}>
                  {isMorning || isDetail ? (
                    <Parallax
                      className={
                        frame.arched
                          ? 'frame-arch shadow-[var(--shadow-soft)] md:ring-[10px] md:ring-ivory'
                          : 'rounded-[var(--radius-card)]'
                      }
                    >
                      {inner}
                    </Parallax>
                  ) : (
                    <Reveal>{inner}</Reveal>
                  )}
                  <figcaption
                    className={
                      index === 0
                        ? 'text-sm text-espresso-muted md:pr-16 lg:pr-24'
                        : 'text-sm text-espresso-muted'
                    }
                  >
                    {frame.caption}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      {/* Placeholder testimonials */}
      <section aria-labelledby="about-testimonials-heading" className="section-studio bg-sand/50">
        <div className="container-studio space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Client words (placeholder preview)
            </p>
            <HeadingReveal id="about-testimonials-heading">Calm notes from the chair</HeadingReveal>
            <p className="text-sm text-espresso-muted">
              Sample quotes shown strictly for layout preview. Real reviews are published only
              after explicit client consent.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {data.testimonials.map((t) => (
              <Card key={t.id} tone="white" padding="lg" className="flex flex-col justify-between gap-5">
                <blockquote className="font-serif text-2xl leading-snug text-espresso">
                  “{t.quote}”
                </blockquote>
                <div className="border-t border-sand pt-3 text-sm">
                  <p className="font-semibold text-espresso">{t.name}</p>
                  <p className="text-espresso-muted">{t.occasion}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
