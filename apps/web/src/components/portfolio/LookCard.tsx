'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { LookItem } from '@makeover/shared';
import { MediaFrame } from '@/components/ui';
import { SaveLookButton } from './SaveLookButton';

export interface LookCardProps {
  look: LookItem;
  /** Invoked before navigating to the look lightbox/page (used to record scroll position) */
  onOpen?: (slug: string) => void;
  priority?: boolean;
}

/**
 * Portfolio masonry card.
 * Includes a fine-pointer-only floating "View" label over the photo area only,
 * leaving cursor untouched on the Save control and link text.
 */
export function LookCard({ look, onOpen, priority = false }: LookCardProps) {
  const [cursor, setCursor] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setCursor({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  }

  return (
    <article className="group break-inside-avoid">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)] transition-shadow duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:shadow-[var(--shadow-popover)]">
        <Link
          href={`/portfolio/${look.slug}`}
          scroll={false}
          data-look-card={look.slug}
          onClick={() => onOpen?.(look.slug)}
          className="block focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-espresso rounded-[var(--radius-card)]"
        >
          <div
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setCursor((prev) => ({ ...prev, active: false }))}
            className="relative overflow-hidden md:cursor-none"
          >
            <MediaFrame
              src={look.image}
              alt={look.alt}
              label={look.imageLabel}
              aspect={look.aspect}
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              imgClassName="object-top"
              className="rounded-none transition-transform duration-[var(--duration-filter)] ease-[var(--ease-studio)] group-hover:scale-[1.02]"
            />

            {/* "View" cursor label — rendered purely decoratively over photo on mouse devices */}
            {cursor.active && (
              <span
                aria-hidden="true"
                style={{ left: cursor.x, top: cursor.y }}
                className="pointer-events-none absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 rounded-full bg-espresso px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.04em] text-ivory shadow-[var(--shadow-popover)] md:inline-flex"
              >
                View
              </span>
            )}
          </div>

          <div className="space-y-1 px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">
                {look.occasions[0]}
              </p>
              <span className="text-xs text-espresso-muted">{look.finish}</span>
            </div>
            <h2 className="font-serif text-2xl leading-snug text-espresso">{look.title}</h2>
            <p className="text-sm text-espresso-muted">{look.hair}</p>
          </div>
        </Link>

        {/* Save toggle sits outside the link so cursor remains normal and click won't open modal */}
        <SaveLookButton
          lookId={look.id}
          lookTitle={look.title}
          variant="icon"
          className="absolute top-3 right-3 z-20"
        />
      </div>
    </article>
  );
}
