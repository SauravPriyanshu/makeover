'use client';

import React, { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { LookListResponse, LookSort } from '@makeover/shared';
import { PORTFOLIO_CATEGORIES } from '@makeover/shared';
import { Button, Chip, EmptyState, FormField } from '@/components/ui';
import { LookCard } from './LookCard';

const SCROLL_KEY = 'aanya_portfolio_scroll';

export interface PortfolioBrowserProps {
  data: LookListResponse;
  activeCategory: string;
  activeSearch: string;
  activeSort: LookSort;
  activePage: number;
}

export function PortfolioBrowser({
  data,
  activeCategory,
  activeSearch,
  activeSort,
  activePage,
}: PortfolioBrowserProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchState, setSearchState] = useState({ source: activeSearch, draft: activeSearch });
  const searchDraft = searchState.source === activeSearch ? searchState.draft : activeSearch;
  const debounceRef = useRef<number | null>(null);

  // Restore saved scroll position when returning to /portfolio via Back
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SCROLL_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { url?: string; y?: number };
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (parsed.url === currentUrl && typeof parsed.y === 'number' && parsed.y > 0) {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: parsed.y, behavior: 'auto' });
        });
        window.sessionStorage.removeItem(SCROLL_KEY);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  function buildUrl(overrides: {
    category?: string;
    q?: string;
    sort?: LookSort;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const category = overrides.category ?? activeCategory;
    const q = (overrides.q ?? activeSearch).trim();
    const sort = overrides.sort ?? activeSort;
    const page = overrides.page ?? 1;

    if (category && category !== 'all') params.set('category', category);
    if (q) params.set('q', q);
    if (sort && sort !== 'featured') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));

    const qs = params.toString();
    return qs ? `/portfolio?${qs}` : '/portfolio';
  }

  function updateQuery(
    overrides: { category?: string; q?: string; sort?: LookSort; page?: number },
    mode: 'push' | 'replace' = 'push',
  ) {
    const nextUrl = buildUrl(overrides);
    startTransition(() => {
      if (mode === 'replace') {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: false });
      }
    });
  }

  function handleSearchChange(value: string) {
    setSearchState({ source: activeSearch, draft: value });
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      updateQuery({ q: value, page: 1 }, 'replace');
    }, 260);
  }

  function handleClearAll() {
    setSearchState({ source: activeSearch, draft: '' });
    updateQuery({ category: 'all', q: '', sort: 'featured', page: 1 }, 'push');
  }

  function handleOpenCard(slug: string) {
    try {
      const payload = {
        url: `${window.location.pathname}${window.location.search}`,
        y: window.scrollY,
        slug,
      };
      window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage access errors.
    }
  }

  const hasFilters = activeCategory !== 'all' || Boolean(activeSearch.trim());

  return (
    <div className="space-y-8" aria-busy={isPending || undefined}>
      {/* Controls bar */}
      <div className="space-y-5 rounded-[var(--radius-card)] border border-sand bg-white p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          {/* Search */}
          <div className="relative flex-1 md:max-w-md">
            <label htmlFor="portfolio-search" className="sr-only">
              Search looks by occasion, finish, style, or hair
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-espresso-muted"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              id="portfolio-search"
              type="search"
              value={searchDraft}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search bridal, airbrush, bun, velvet..."
              className="h-12 w-full rounded-[var(--radius-control)] border border-field-border bg-ivory/40 pr-11 pl-10 font-sans text-base text-espresso placeholder:text-espresso-muted/75 transition-colors hover:border-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            />
            {searchDraft && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => handleSearchChange('')}
                className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-espresso-muted hover:bg-sand hover:text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="flex items-end gap-3">
            <FormField
              as="select"
              id="portfolio-sort"
              label="Sort looks"
              value={activeSort}
              onChange={(e) => updateQuery({ sort: e.target.value as LookSort, page: 1 }, 'replace')}
              containerClassName="w-full min-w-[180px] sm:w-auto"
              options={[
                { value: 'featured', label: 'Featured first' },
                { value: 'newest', label: 'Newest first' },
                { value: 'title', label: 'Title (A–Z)' },
              ]}
            />
          </div>
        </div>

        {/* Category chips with live counts */}
        <div
          role="group"
          aria-label="Filter looks by category"
          className="flex flex-wrap gap-2 border-t border-sand pt-4"
        >
          {PORTFOLIO_CATEGORIES.map((cat) => {
            const count = data.counts[cat.slug] ?? 0;
            const selected = activeCategory === cat.slug;
            return (
              <Chip
                key={cat.slug}
                count={count}
                selected={selected}
                onClick={() => updateQuery({ category: cat.slug, page: 1 }, 'push')}
              >
                {cat.label}
              </Chip>
            );
          })}
        </div>

        {/* Result summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-espresso-muted">
          <p aria-live="polite">
            Showing <span className="font-medium text-espresso">{data.items.length}</span> of{' '}
            <span className="font-medium text-espresso">{data.total}</span>{' '}
            {data.total === 1 ? 'look' : 'looks'}
            {activeSearch.trim() ? (
              <>
                {' '}
                for <span className="font-medium text-espresso">“{activeSearch.trim()}”</span>
              </>
            ) : null}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-medium text-bronze-deep underline decoration-1 underline-offset-4 hover:text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Masonry grid or empty state */}
      {data.items.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="h-6 w-6" strokeWidth={1.5} />}
          title="No looks match those filters."
          description="Try a different keyword or reset the category filter to browse the full studio collection."
          action={
            <Button variant="primary" onClick={handleClearAll}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div
          className={
            isPending
              ? 'columns-1 gap-6 space-y-6 opacity-70 transition-opacity sm:columns-2 lg:columns-3'
              : 'columns-1 gap-6 space-y-6 transition-opacity sm:columns-2 lg:columns-3'
          }
        >
          {data.items.map((look, index) => (
            <LookCard
              key={look.id}
              look={look}
              priority={index < 2}
              onOpen={handleOpenCard}
            />
          ))}
        </div>
      )}

      {/* Load more */}
      {data.hasMore && (
        <div className="flex flex-col items-center gap-2 pt-4">
          <Button
            variant="outline"
            size="lg"
            loading={isPending}
            onClick={() => updateQuery({ page: activePage + 1 }, 'replace')}
          >
            Load more looks
          </Button>
          <p className="text-xs text-espresso-muted">
            {data.total - data.items.length} more{' '}
            {data.total - data.items.length === 1 ? 'look' : 'looks'} remaining
          </p>
        </div>
      )}
    </div>
  );
}
