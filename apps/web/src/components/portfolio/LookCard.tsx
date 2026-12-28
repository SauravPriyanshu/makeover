'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { LookItem } from '@makeover/shared';
import { ImageFrame } from '@/components/motion/ImageFrame';
import { SaveLookButton } from './SaveLookButton';

export interface LookCardOriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius: string;
  image: string | null;
}

export interface LookCardProps {
  look: LookItem;
  /** Invoked before navigating to the look lightbox/page (records scroll + origin rect for Flip) */
  onOpen?: (slug: string, rect: LookCardOriginRect) => void;
  priority?: boolean;
  className?: string;
}

/**
 * Editorial 3:4 portfolio card.
 * - Hover & keyboard focus: image scales to 1.04 (0.7s ease-silk), soft bottom gradient
 *   reveals look name and metadata, and an arrow slides in 8px.
 * - Touch devices (hover: none): bottom gradient and look name stay always visible.
 * - Fine-pointer devices show a "View" label over the photo area only.
 * - Keeps all original DOM text and order identical to the content baseline.
 */
export function LookCard({ look, onOpen, priority = false, className }: LookCardProps) {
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

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const media = event.currentTarget.querySelector<HTMLElement>('[data-card-media="true"]');
    const r = (media ?? event.currentTarget).getBoundingClientRect();
    onOpen?.(look.slug, {
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      borderRadius: getComputedStyle(event.currentTarget).borderRadius || '16px',
      image: look.image,
    });
  }

  return (
    <article data-flip-id={look.id} className={className}>
      <div className="group relative overflow-hidden rounded-[var(--radius-card)] bg-sand shadow-[var(--shadow-soft)] transition-shadow duration-[var(--duration-hover)] ease-[var(--ease-silk)] hover:shadow-[var(--shadow-popover)] focus-within:shadow-[var(--shadow-popover)]">
        <Link
          href={`/portfolio/${look.slug}`}
          scroll={false}
          data-look-card={look.slug}
          onClick={handleClick}
          className="relative block overflow-hidden rounded-[var(--radius-card)] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ivory"
        >
          <div
            data-card-media="true"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setCursor((prev) => ({ ...prev, active: false }))}
            className="relative overflow-hidden md:cursor-none"
          >
            {/* Inner image scale owned strictly by hover/focus CSS (1.05 over 0.7s ease-silk) */}
            <div className="transition-transform duration-700 ease-[var(--ease-silk)] will-change-transform group-hover:[transform:scale(1.05)] group-focus-within:[transform:scale(1.05)]">
              <ImageFrame
                src={look.image}
                alt={look.alt}
                label={look.imageLabel}
                aspect="portrait"
                priority={priority}
                hoverZoom={false}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="rounded-none"
              />
            </div>

            {/* Bottom scrim + look name: always visible on touch; fades in on hover/focus on mouse */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/88 via-espresso/45 to-transparent px-4 pt-16 pb-4 text-ivory transition-opacity duration-[var(--duration-hover)] ease-[var(--ease-silk)] opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p className="micro-label font-medium text-ivory/90">
                      {look.occasions[0]}
                    </p>
                    <span className="text-xs text-ivory/80">{look.finish}</span>
                  </div>
                  <h2 className="font-serif text-2xl leading-snug text-ivory">{look.title}</h2>
                  <p className="text-sm text-ivory/85">{look.hair}</p>
                </div>

                <ArrowRight
                  className="mb-1 h-5 w-5 shrink-0 -translate-x-2 text-ivory opacity-0 transition-[transform,opacity] duration-[var(--duration-hover)] ease-[var(--ease-silk)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* "View" cursor label — decorative, fine-pointer mouse devices only */}
            {cursor.active && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0) translate(-50%, -50%)`,
                }}
                className="pointer-events-none absolute top-0 left-0 z-10 hidden rounded-full bg-ivory px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.04em] text-espresso shadow-[var(--shadow-popover)] will-change-transform md:inline-flex"
              >
                View
              </span>
            )}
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
