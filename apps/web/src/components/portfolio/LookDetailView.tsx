'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LookItem } from '@makeover/shared';
import { Card, Chip, MediaFrame } from '@/components/ui';
import { cn } from '@/lib/cn';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { LookHotspots } from './LookHotspots';
import { SaveLookButton } from './SaveLookButton';
import { ShareButton } from './ShareButton';

export interface LookDetailViewProps {
  look: LookItem;
  related: LookItem[];
  prevSlug?: string | null;
  nextSlug?: string | null;
  mode?: 'page' | 'modal';
  onNavigate?: (slug: string) => void;
}

export function LookDetailView({
  look,
  related,
  prevSlug,
  nextSlug,
  mode = 'page',
  onNavigate,
}: LookDetailViewProps) {
  const hasBeforeAfter = Boolean(look.beforeLabel || look.beforeImage);
  const [viewMode, setViewMode] = useState<'hotspots' | 'compare'>('hotspots');

  const enquiryHref = `/contact?looks=${encodeURIComponent(look.id)}&occasion=${encodeURIComponent(
    look.occasions[0] ?? '',
  )}`;

  return (
    <div className={cn(mode === 'page' ? 'space-y-14' : 'space-y-10')}>
      {mode === 'page' && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/portfolio"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm font-sans text-sm font-medium text-espresso underline decoration-field-border underline-offset-4 transition-colors hover:text-bronze-deep hover:decoration-bronze-deep focus-visible:outline-2 focus-visible:outline-espresso"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Back to portfolio</span>
          </Link>

          <div className="flex items-center gap-2">
            {prevSlug && (
              <Link
                href={`/portfolio/${prevSlug}`}
                aria-label="Previous look"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 text-espresso transition-colors hover:border-espresso hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-espresso"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            )}
            {nextSlug && (
              <Link
                href={`/portfolio/${nextSlug}`}
                aria-label="Next look"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 text-espresso transition-colors hover:border-espresso hover:bg-sand/60 focus-visible:outline-2 focus-visible:outline-espresso"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Main split */}
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Media column */}
        <div data-lightbox-media="true" className="space-y-4 lg:col-span-6">
          {hasBeforeAfter && (
            <div role="tablist" aria-label="Look view mode" className="inline-flex gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'hotspots'}
                onClick={() => setViewMode('hotspots')}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                  viewMode === 'hotspots'
                    ? 'border-espresso bg-espresso text-ivory'
                    : 'border-field-border/65 bg-white text-espresso hover:border-espresso',
                )}
              >
                Details &amp; notes
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'compare'}
                onClick={() => setViewMode('compare')}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                  viewMode === 'compare'
                    ? 'border-espresso bg-espresso text-ivory'
                    : 'border-field-border/65 bg-white text-espresso hover:border-espresso',
                )}
              >
                Before &amp; after
              </button>
            </div>
          )}

          {hasBeforeAfter && viewMode === 'compare' ? (
            <BeforeAfterSlider
              title={look.title}
              beforeImage={look.beforeImage}
              afterImage={look.image}
              beforeLabel={look.beforeLabel ?? 'Before'}
              afterLabel={look.imageLabel}
              beforeAlt={look.beforeAlt ?? `Before ${look.title}`}
              afterAlt={look.alt}
              aspect={look.aspect === 'landscape' ? 'landscape' : 'editorial'}
            />
          ) : (
            <LookHotspots
              src={look.image}
              alt={look.alt}
              label={look.imageLabel}
              aspect={look.aspect}
              hotspots={look.hotspots}
              priority={mode === 'page'}
            />
          )}
        </div>

        {/* Details column */}
        <div data-lightbox-details="true" className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {look.occasions.map((occasion) => (
                <Chip key={occasion} interactive={false} tone="subtle">
                  {occasion}
                </Chip>
              ))}
            </div>
            <h1
              className={cn(
                'font-serif font-medium text-espresso',
                mode === 'modal' ? 'text-[clamp(2rem,4vw,2.75rem)] leading-tight' : '',
              )}
            >
              {look.title}
            </h1>
            <p className="max-w-[56ch] text-base leading-relaxed text-espresso-muted sm:text-lg">
              {look.note}
            </p>
          </div>

          <div className="h-px w-14 bg-bronze" aria-hidden="true" />

          {/* Metadata grid */}
          <dl
            className={cn(
              'grid grid-cols-2 gap-4 text-sm sm:grid-cols-3',
              mode === 'modal'
                ? 'border-y border-sand py-5'
                : 'rounded-[var(--radius-card)] border border-sand bg-ivory/75 p-5',
            )}
          >
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                Style
              </dt>
              <dd className="font-medium text-espresso">{look.style}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                Finish
              </dt>
              <dd className="font-medium text-espresso">{look.finish}</dd>
            </div>
            <div className="space-y-1 col-span-2 sm:col-span-1">
              <dt className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                Hair
              </dt>
              <dd className="font-medium text-espresso">{look.hair}</dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="space-y-3">
            <Link
              href={enquiryHref}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-[background-color,transform] duration-[var(--duration-hover)] hover:bg-espresso-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:w-auto"
            >
              <span>Enquire for a similar look</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <div className="flex flex-wrap gap-3">
              <SaveLookButton lookId={look.id} lookTitle={look.title} />
              <ShareButton
                title={`${look.title} | Amrita Gupta Makeover Studio`}
                text={look.note}
                path={`/portfolio/${look.slug}`}
              />
            </div>
          </div>

          {look.isDummy && (
            <p className="text-xs text-espresso-muted">
              Placeholder look entry for preview. Real photographs are published only after client
              consent is confirmed.
            </p>
          )}
        </div>
      </div>

      {/* Related looks */}
      {related.length > 0 && (
        <section aria-labelledby="related-looks-heading" className="space-y-5 border-t border-sand pt-8">
          <h2 id="related-looks-heading" className="font-serif text-[1.75rem] text-espresso">
            Related looks
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {related.map((item) => (
              <Card
                key={item.id}
                as="article"
                tone="white"
                padding="none"
                interactive
                className="overflow-hidden"
              >
                <Link
                  href={`/portfolio/${item.slug}`}
                  scroll={mode === 'page'}
                  onClick={(e) => {
                    if (mode === 'modal' && onNavigate) {
                      e.preventDefault();
                      onNavigate(item.slug);
                    }
                  }}
                  className="block focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-espresso rounded-[var(--radius-card)]"
                >
                  <MediaFrame
                    src={item.image}
                    alt={item.alt}
                    label={item.imageLabel}
                    aspect="portrait"
                    className="rounded-none"
                    sizes="(max-width: 640px) 100vw, 280px"
                  />
                  <div className="p-4">
                    <p className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                      {item.occasions[0]}
                    </p>
                    <p className="mt-0.5 font-serif text-2xl leading-snug text-espresso">
                      {item.title}
                    </p>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
