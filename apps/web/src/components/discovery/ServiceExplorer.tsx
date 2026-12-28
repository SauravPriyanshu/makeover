'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import type { PartyOffering } from '@makeover/shared';
import { cn } from '@/lib/cn';
import { ImageFrame, Parallax, Reveal } from '@/components/motion';

export interface ServiceExplorerProps {
  offerings: PartyOffering[];
}

function getOfferingAspect(slug: string): 'portrait' | 'landscape' {
  // Exact ratios per spec: 4:3 for studio-morning (groups), 3:4 for finishing-detail & hair-draping & party.
  return slug === 'groups' ? 'landscape' : 'portrait';
}

function usesParallax(image: string | null | undefined): boolean {
  if (!image) return false;
  return (
    image.includes('studio-morning') ||
    image.includes('finishing-detail') ||
    image.includes('about-artist') ||
    image.includes('hero-bridal')
  );
}

/**
 * Unboxed editorial service explorer:
 * - Single DOM copy of text & images (exact order preserved for accessibility & baseline).
 * - Desktop (lg+): hovering or focusing a service crossfades its photo into one sticky
 *   frame beside the hairline-divided service list.
 * - Phones / tablets: each photo sits directly above its own service copy.
 * - Ratios strictly match assets (3:4 for finishing-detail / hair-draping / party, 4:3 for studio-morning).
 */
export function ServiceExplorer({ offerings }: ServiceExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:grid-rows-[repeat(4,auto)] lg:items-start lg:gap-x-14 lg:gap-y-0">
      {offerings.map((offering, index) => {
        const aspect = getOfferingAspect(offering.slug);
        const isActive = index === activeIndex;
        const isParallax = usesParallax(offering.image);
        const isFirst = index === 0;
        const rowClass =
          index === 0
            ? 'lg:row-start-1'
            : index === 1
              ? 'lg:row-start-2'
              : index === 2
                ? 'lg:row-start-3'
                : 'lg:row-start-4';

        const frameContent = (
          <ImageFrame
            src={offering.image}
            alt={offering.title}
            label={offering.imageLabel}
            aspect={aspect}
            arched={isFirst}
            sizes="(max-width: 1024px) 100vw, 560px"
          />
        );

        return (
          <React.Fragment key={offering.slug}>
            {/* Image: inline above its service on phones; all 4 stack inside one sticky frame on lg+ */}
            <div
              className={cn(
                'lg:col-start-7 lg:col-span-6 lg:row-start-1 lg:row-span-4 lg:sticky lg:top-28 lg:self-start lg:transition-opacity lg:duration-500 lg:ease-[var(--ease-silk)]',
                isActive ? 'lg:z-10 lg:opacity-100' : 'lg:pointer-events-none lg:z-0 lg:opacity-0',
              )}
            >
              {isParallax ? (
                <Parallax className={cn(isFirst ? 'frame-arch' : 'rounded-[var(--radius-card)]')}>
                  {frameContent}
                </Parallax>
              ) : (
                <Reveal>{frameContent}</Reveal>
              )}
            </div>

            {/* Unboxed hairline-divided service entry */}
            <div
              onMouseEnter={() => setActiveIndex(index)}
              onFocusCapture={() => setActiveIndex(index)}
              className={cn(
                'space-y-4 border-b border-sand pb-10 lg:col-start-1 lg:col-span-6 lg:py-9 lg:pr-4',
                index === 0 && 'lg:border-t',
                rowClass,
                isActive && 'lg:border-b-bronze/55',
              )}
            >
              <p className="micro-label font-semibold text-bronze-deep tabular-nums">
                0{index + 1} · Service
              </p>
              <h2 className="font-serif text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] leading-tight text-espresso">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  className={cn(
                    'text-left transition-colors duration-[var(--duration-hover)] ease-[var(--ease-silk)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso rounded-sm',
                    isActive ? 'lg:text-espresso' : 'lg:text-espresso/70 hover:text-espresso',
                  )}
                >
                  {offering.title}
                </button>
              </h2>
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
          </React.Fragment>
        );
      })}
    </div>
  );
}
