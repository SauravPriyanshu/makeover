import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@makeover/shared';
import { MediaFrame } from '@/components/ui';

export interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Home hero — LCP-safe server component.
 * The hero portrait and H1 paint immediately at full opacity (no opacity:0 or clip hide)
 * with fixed aspect ratio for zero layout shift (CLS 0).
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative overflow-x-clip bg-ivory pt-[92px] pb-12 sm:pt-[104px] md:pb-16 lg:min-h-[calc(100svh-1px)] lg:flex lg:items-center lg:pt-[96px] lg:pb-14"
    >
      {/* Subtle architectural nude sweep in the right backdrop — purely decorative */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-[40%] bg-nude/45 lg:block"
      />

      <div className="container-studio relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial headline & actions */}
        <div className="space-y-6 lg:col-span-6 lg:pr-6 xl:col-span-7">
          <div className="space-y-4">
            <p className="font-sans text-xs font-medium tracking-[0.14em] uppercase text-rose-deep sm:text-sm">
              {hero.eyebrow}
            </p>
            <h1
              id="home-hero-title"
              className="max-w-[11ch] font-serif font-medium text-espresso"
            >
              {hero.headline}
            </h1>
          </div>

          <div className="h-px w-16 bg-gold" aria-hidden="true" />

          <p className="max-w-[44ch] text-base leading-relaxed text-espresso-muted sm:text-lg">
            {hero.lead}
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Link
              href={hero.primaryCta.href}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-7 font-sans text-sm font-medium tracking-[0.01em] text-ivory transition-[background-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:bg-espresso-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              <span>{hero.primaryCta.label}</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <Link
              href={hero.secondaryCta.href}
              className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso bg-transparent px-7 font-sans text-sm font-medium tracking-[0.01em] text-espresso transition-[background-color,color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:bg-espresso hover:text-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>

          {/* Quiet studio pillars — hairline separated, zero loud badges */}
          <ul
            aria-label="Studio focus"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-nude pt-5 text-sm text-espresso-muted"
          >
            {hero.pillars.map((pillar) => (
              <li key={pillar} className="inline-flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                <span>{pillar}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Signature arched LCP portrait frame */}
        <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[390px] lg:col-span-6 lg:mx-0 lg:ml-auto lg:max-w-[430px] xl:col-span-5 xl:max-w-[460px]">
          {/* Offset thin gold arch frame for quiet editorial depth */}
          <div
            aria-hidden="true"
            className="frame-arch pointer-events-none absolute -inset-x-3 -top-3 bottom-3 hidden border border-gold/65 sm:block lg:-left-4 lg:right-4"
          />

          <div className="relative">
            <MediaFrame
              src={hero.image}
              alt={hero.imageAlt}
              label={hero.imageLabel}
              aspect="portrait"
              arched
              priority
              sizes="(max-width: 640px) 330px, (max-width: 1024px) 390px, 460px"
              imgClassName="object-top"
              className="shadow-[var(--shadow-soft)]"
            />
          </div>

          {/* Editorial note tucked cleanly below on mobile and beside bottom edge on desktop */}
          <div className="mt-4 rounded-[var(--radius-card)] border border-nude bg-white px-5 py-4 shadow-[var(--shadow-soft)] lg:absolute lg:-left-16 lg:bottom-8 lg:mt-0 lg:max-w-[260px]">
            <p className="font-sans text-xs font-semibold tracking-[0.08em] uppercase text-rose-deep">
              {hero.captionTitle}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-espresso-muted">{hero.captionBody}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
