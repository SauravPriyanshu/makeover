'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import type { LookItem } from '@makeover/shared';
import type { FindYourLookOptions } from '@/lib/data';
import { Button, Card, Chip, MediaFrame } from '@/components/ui';
import { SaveLookButton } from '@/components/portfolio';
import { ViewCursorFrame } from '@/components/portfolio/ViewCursorFrame';
import { recordLookOrigin } from '@/lib/lookOrigin';

export interface FindYourLookProps {
  looks: LookItem[];
  options: FindYourLookOptions;
}

interface Selection {
  occasion: string;
  style: string;
  finish: string;
  hair: string;
}

const EMPTY_SELECTION: Selection = {
  occasion: '',
  style: '',
  finish: '',
  hair: '',
};

function scoreLook(look: LookItem, sel: Selection): number {
  let score = 0;
  if (sel.occasion && look.occasions.includes(sel.occasion)) score += 1;
  if (sel.style && look.style === sel.style) score += 1;
  if (sel.finish && look.finish === sel.finish) score += 1;
  if (sel.hair && look.hair === sel.hair) score += 1;
  return score;
}

export function FindYourLook({ looks, options }: FindYourLookProps) {
  const [sel, setSel] = useState<Selection>(EMPTY_SELECTION);

  const activeFilterCount = [sel.occasion, sel.style, sel.finish, sel.hair].filter(Boolean).length;

  const { exactMatches, closestMatches } = useMemo(() => {
    if (activeFilterCount === 0) {
      return { exactMatches: looks, closestMatches: [] as LookItem[] };
    }

    const scored = looks.map((look) => ({ look, score: scoreLook(look, sel) }));
    const exact = scored.filter((item) => item.score === activeFilterCount).map((i) => i.look);
    const closest =
      exact.length === 0
        ? scored
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map((i) => i.look)
        : [];

    return { exactMatches: exact, closestMatches: closest };
  }, [activeFilterCount, looks, sel]);

  function toggleField(field: keyof Selection, value: string) {
    setSel((prev) => ({ ...prev, [field]: prev[field] === value ? '' : value }));
  }

  function buildEnquiryHref(look?: LookItem) {
    const params = new URLSearchParams();
    const occasion = sel.occasion || look?.occasions[0] || '';
    if (occasion) params.set('occasion', occasion);
    if (sel.style || look?.style) params.set('style', sel.style || look?.style || '');
    if (sel.finish || look?.finish) params.set('finish', sel.finish || look?.finish || '');
    if (sel.hair || look?.hair) params.set('hair', sel.hair || look?.hair || '');
    if (look) {
      params.set('looks', look.id);
    } else if (exactMatches.length > 0 && exactMatches.length <= 3) {
      params.set('looks', exactMatches.map((l) => l.id).join(','));
    }
    const qs = params.toString();
    return qs ? `/contact?${qs}` : '/contact';
  }

  const displayedLooks = exactMatches.length > 0 ? exactMatches : closestMatches;
  const showingClosest = exactMatches.length === 0 && closestMatches.length > 0;

  return (
    <div className="space-y-10">
      {/* Preference selector panel */}
      <Card tone="white" padding="lg" className="space-y-7">
        <div className="grid gap-7 md:grid-cols-2">
          <FilterGroup
            label="1. Occasion"
            values={options.occasions}
            selected={sel.occasion}
            onToggle={(v) => toggleField('occasion', v)}
          />
          <FilterGroup
            label="2. Style mood"
            values={options.styles}
            selected={sel.style}
            onToggle={(v) => toggleField('style', v)}
          />
          <FilterGroup
            label="3. Skin finish"
            values={options.finishes}
            selected={sel.finish}
            onToggle={(v) => toggleField('finish', v)}
          />
          <FilterGroup
            label="4. Hair direction"
            values={options.hairs}
            selected={sel.hair}
            onToggle={(v) => toggleField('hair', v)}
          />
        </div>

        <div className="flex flex-col gap-4 border-t border-sand pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-espresso-muted" aria-live="polite">
              {showingClosest ? (
                <>
                  No exact match — showing{' '}
                  <span className="font-semibold text-espresso">{closestMatches.length}</span>{' '}
                  closest {closestMatches.length === 1 ? 'look' : 'looks'}
                </>
              ) : (
                <>
                  <span className="font-semibold text-espresso">{exactMatches.length}</span>{' '}
                  matching {exactMatches.length === 1 ? 'look' : 'looks'}
                </>
              )}
            </p>
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                leftIcon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}
                onClick={() => setSel(EMPTY_SELECTION)}
                className="h-10 px-3"
              >
                Reset
              </Button>
            )}
          </div>

          <Link
            href={buildEnquiryHref()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
          >
            <span>Enquire with these preferences</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </Card>

      {/* Results */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="font-serif text-[2rem] text-espresso">
            {showingClosest ? 'Closest matches' : 'Matching looks'}
          </h2>
        </div>

        {displayedLooks.length === 0 ? (
          <Card tone="ivory" padding="lg" className="text-center space-y-4">
            <p className="font-serif text-2xl text-espresso">No direct match yet</p>
            <p className="mx-auto max-w-[46ch] text-sm text-espresso-muted">
              Try clearing one preference, or send your combination directly to the artist for a
              custom suggestion.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => setSel(EMPTY_SELECTION)}>
                Clear preferences
              </Button>
              <Link
                href={buildEnquiryHref()}
                className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] bg-espresso px-6 text-sm font-medium text-ivory hover:bg-espresso-hover"
              >
                Send to artist
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedLooks.map((look) => (
              <Card
                key={look.id}
                as="article"
                tone="white"
                padding="none"
                className="flex flex-col overflow-hidden shadow-[var(--shadow-soft)]"
              >
                <div className="relative">
                  <Link
                    href={`/portfolio/${look.slug}`}
                    scroll={false}
                    data-look-card={look.slug}
                    onClick={(e) => recordLookOrigin(look.slug, e.currentTarget, look.image)}
                    className="block focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-espresso"
                  >
                    <ViewCursorFrame data-card-media="true">
                      <MediaFrame
                        src={look.image}
                        alt={look.alt}
                        label={look.imageLabel}
                        aspect="portrait"
                        className="rounded-none"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </ViewCursorFrame>
                  </Link>
                  <SaveLookButton
                    lookId={look.id}
                    lookTitle={look.title}
                    variant="icon"
                    className="absolute top-3 right-3 z-10"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                      {look.occasions.join(' · ')}
                    </p>
                    <h3 className="font-serif text-2xl leading-snug text-espresso">{look.title}</h3>
                    <p className="text-sm text-espresso-muted">
                      {look.style} · {look.finish} · {look.hair}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-sand pt-3">
                    <Link
                      href={`/portfolio/${look.slug}`}
                      className="text-sm font-medium text-espresso-muted underline decoration-field-border/70 underline-offset-4 hover:text-espresso"
                    >
                      View details
                    </Link>
                    <Link
                      href={buildEnquiryHref(look)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] bg-espresso px-4 text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-espresso"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterGroup({
  label,
  values,
  selected,
  onToggle,
}: {
  label: string;
  values: string[];
  selected: string;
  onToggle: (value: string) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-espresso">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((val) => (
          <Chip key={val} selected={selected === val} onClick={() => onToggle(val)}>
            {val}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}
