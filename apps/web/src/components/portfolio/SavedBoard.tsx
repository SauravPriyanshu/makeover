'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import type { LookItem } from '@makeover/shared';
import { clearSavedLooks, removeSavedLook, useSavedLookIds } from '@/lib/saved';
import { Button, Card, EmptyState, MediaFrame, Modal, Skeleton, useToast } from '@/components/ui';
import { ShareButton } from './ShareButton';
import { ViewCursorFrame } from './ViewCursorFrame';
import { recordLookOrigin } from '@/lib/lookOrigin';

const emptySubscribe = () => () => {};

export interface SavedBoardProps {
  allLooks: LookItem[];
}

export function SavedBoard({ allLooks }: SavedBoardProps) {
  const hydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const savedIds = useSavedLookIds();
  const { showToast } = useToast();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const savedLooks = useMemo(() => {
    const map = new Map(allLooks.map((look) => [look.id, look]));
    return savedIds.map((id) => map.get(id)).filter((item): item is LookItem => Boolean(item));
  }, [allLooks, savedIds]);

  function handleRemove(look: LookItem) {
    removeSavedLook(look.id);
    showToast({
      title: 'Removed from saved looks',
      description: look.title,
      tone: 'info',
    });
  }

  function handleConfirmClear() {
    clearSavedLooks();
    setConfirmClearOpen(false);
    showToast({
      title: 'Inspiration board cleared',
      description: 'You can save new looks anytime from the portfolio.',
      tone: 'info',
    });
  }

  if (!hydrated) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <Card key={i} tone="white" padding="none" className="overflow-hidden">
            <Skeleton variant="block" className="rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton variant="line" className="w-1/3" />
              <Skeleton variant="heading" className="h-6 w-3/4" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (savedLooks.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-6 w-6" strokeWidth={1.5} />}
        title="Your inspiration board is waiting."
        description="Save looks from the portfolio as you browse, then share your shortlist or send it directly to the artist."
        action={
          <Link
            href="/portfolio"
            className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
          >
            Explore portfolio
          </Link>
        }
        secondaryAction={
          <Link
            href="/find-your-look"
            className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 font-sans text-sm font-medium text-espresso transition-colors hover:bg-espresso hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
          >
            Find your look
          </Link>
        }
      />
    );
  }

  const enquiryHref = `/contact?looks=${encodeURIComponent(savedLooks.map((l) => l.id).join(','))}`;
  const sharePath = `/saved?looks=${encodeURIComponent(savedLooks.map((l) => l.slug).join(','))}`;

  return (
    <div className="space-y-8">
      {/* Action toolbar */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-sand bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-espresso-muted">
          <span className="font-semibold text-espresso tabular-nums">{savedLooks.length}</span>{' '}
          {savedLooks.length === 1 ? 'look' : 'looks'} saved on this device
        </p>

        <div className="flex flex-wrap gap-3">
          <ShareButton
            title="My saved looks | Amrita Gupta Makeover Studio"
            text={`My saved looks: ${savedLooks.map((l) => l.title).join(', ')}`}
            path={sharePath}
            label="Share board"
          />
          <Button variant="ghost" onClick={() => setConfirmClearOpen(true)}>
            Clear all
          </Button>
          <Link
            href={enquiryHref}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
          >
            <span>Send to the artist</span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Saved grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {savedLooks.map((look) => (
          <Card
            key={look.id}
            as="article"
            tone="white"
            padding="none"
            className="flex flex-col overflow-hidden shadow-[var(--shadow-soft)]"
          >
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
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="rounded-none"
                />
              </ViewCursorFrame>
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                    {look.occasions[0]}
                  </p>
                  <span className="text-xs text-espresso-muted">{look.finish}</span>
                </div>
                <Link
                  href={`/portfolio/${look.slug}`}
                  className="font-serif text-2xl leading-snug text-espresso hover:text-bronze-deep"
                >
                  {look.title}
                </Link>
                <p className="text-sm text-espresso-muted">{look.hair}</p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-sand pt-3">
                <Link
                  href={`/contact?looks=${encodeURIComponent(look.id)}`}
                  className="inline-flex min-h-10 items-center text-sm font-medium text-espresso underline decoration-field-border underline-offset-4 hover:text-bronze-deep hover:decoration-bronze-deep"
                >
                  Enquire
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemove(look)}
                  aria-label={`Remove ${look.title} from saved looks`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-sm font-medium text-error transition-colors hover:bg-error-bg focus-visible:outline-2 focus-visible:outline-error"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear all saved looks?"
        description="This removes every look from your local inspiration board on this device."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmClearOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmClear}>
              Clear board
            </Button>
          </>
        }
      >
        <p className="text-sm text-espresso-muted">
          Saved looks are stored only in your browser. You can always browse the portfolio and save
          them again.
        </p>
      </Modal>
    </div>
  );
}
