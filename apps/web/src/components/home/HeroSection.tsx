import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomeContent } from '@makeover/shared';
import { HairlineRule, ImageFrame, MagneticButton, Parallax } from '@/components/motion';

export interface HeroSectionProps {
  hero: HomeContent['hero'];
}

/**
 * Home hero — uniform ivory backdrop so the transparent header never looks split.
 * - Pure CSS entrance (runs on first paint, zero JS wait; buttons clickable from frame 0).
 * - One element, one owner: clip on frame wrapper, scale on inner wrapper, image inside.
 * - 3:4 portrait sized by both viewport height and width so headline, buttons, and face
 *   fit without scrolling at 1366x768, 1440x900, and 1920x960.
 * - Even concentric bronze arch outline around the photo.
 */
export function HeroSection({ hero }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative overflow-x-clip bg-ivory pt-[78px] pb-10 sm:pt-[96px] md:pb-14 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-[84px] lg:pb-8"
    >
      <div className="container-studio relative z-10 grid items-center gap-6 sm:gap-9 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial headline & actions */}
        <div className="space-y-3.5 sm:space-y-5 lg:col-span-6 lg:pr-4 xl:col-span-7">
          <div className="space-y-3 sm:space-y-4">
            <p className="micro-label hero-rise-label font-medium text-bronze-deep">
              {hero.eyebrow}
            </p>
            <h1
              id="home-hero-title"
              className="hero-rise-headline max-w-[11ch] font-serif font-medium text-espresso"
            >
              {hero.headline}
            </h1>
          </div>

          <div className="hero-rise-paragraph space-y-4 sm:space-y-5">
            <HairlineRule />
            <p className="max-w-[44ch] text-base leading-relaxed text-espresso-muted sm:text-lg">
              {hero.lead}
            </p>
          </div>

          <div
            data-hero-cta="true"
            className="hero-rise-buttons flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <MagneticButton>
              <Link
                href={hero.primaryCta.href}
                className="group/btn relative isolate inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-control)] bg-espresso px-7 font-sans text-sm font-medium tracking-[0.01em] text-ivory transition-[color,transform] duration-[var(--duration-hover)] ease-[var(--ease-silk)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-espresso-hover before:transition-transform before:duration-300 before:ease-[var(--ease-silk)] hover:before:scale-x-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-[var(--duration-hover)] ease-[var(--ease-silk)] group-hover/btn:translate-x-1"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <Link
                href={hero.secondaryCta.href}
                className="group/btn relative isolate inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-espresso bg-transparent px-7 font-sans text-sm font-medium tracking-[0.01em] text-espresso transition-[color,transform] duration-[var(--duration-hover)] ease-[var(--ease-silk)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-espresso before:transition-transform before:duration-300 before:ease-[var(--ease-silk)] hover:text-ivory hover:before:scale-x-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
              >
                {hero.secondaryCta.label}
              </Link>
            </MagneticButton>
          </div>

          {/* Quiet studio pillars — hairline separated */}
          <ul
            aria-label="Studio focus"
            className="hero-rise-note flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-sand pt-3 text-sm text-espresso-muted sm:gap-x-6 sm:gap-y-2 sm:pt-5"
          >
            {hero.pillars.map((pillar) => (
              <li key={pillar} className="inline-flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />
                <span>{pillar}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: 3:4 arched LCP portrait sized by both viewport height and width */}
        <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[360px] lg:col-span-6 lg:mx-0 lg:ml-auto lg:w-[min(100%,calc((100svh-140px)*0.75))] lg:max-w-[440px] xl:col-span-5 xl:max-w-[480px] 2xl:max-w-[520px]">
          {/* Concentric bronze arch outline spaced evenly (12px) around all sides */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 hidden rounded-t-full rounded-b-[calc(var(--radius-card)+12px)] border border-bronze/55 sm:block"
          />

          {/* Nesting: frame (clip) > parallax > scale > image */}
          <div className="hero-photo-clip frame-arch relative overflow-hidden shadow-[var(--shadow-soft)]">
            <Parallax>
              <div className="hero-photo-scale h-full w-full">
                <ImageFrame
                  src={hero.image}
                  alt={hero.imageAlt}
                  label={hero.imageLabel}
                  aspect="portrait"
                  arched
                  priority
                  className="h-full"
                  sizes="(max-width: 640px) 300px, (max-width: 1024px) 360px, 500px"
                />
              </div>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}
