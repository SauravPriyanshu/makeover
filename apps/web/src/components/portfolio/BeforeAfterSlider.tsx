'use client';

import React, { useId, useState } from 'react';
import Image from 'next/image';
import { MoveHorizontal, Sparkles, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface BeforeAfterSliderProps {
  title: string;
  beforeImage: string | null;
  afterImage: string | null;
  beforeLabel?: string;
  afterLabel?: string;
  beforeAlt: string;
  afterAlt: string;
  aspect?: 'portrait' | 'editorial' | 'landscape' | 'square';
  className?: string;
}

const aspectClasses = {
  portrait: 'aspect-[3/4]',
  editorial: 'aspect-[4/5]',
  landscape: 'aspect-[4/3]',
  square: 'aspect-square',
};

/**
 * Accessible before/after comparison built on a native <input type="range">.
 * Works seamlessly with keyboard arrows, screen readers, mouse drag, and touch.
 */
export function BeforeAfterSlider({
  title,
  beforeImage,
  afterImage,
  beforeLabel = 'Before',
  afterLabel = 'After',
  beforeAlt,
  afterAlt,
  aspect = 'editorial',
  className,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(52);
  const inputId = useId();

  return (
    <div className={cn('space-y-3', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[var(--radius-card)] border border-nude select-none',
          aspectClasses[aspect],
        )}
      >
        {/* Base layer: AFTER */}
        <div className="absolute inset-0 bg-champagne">
          {afterImage ? (
            <Image
              src={afterImage}
              alt={afterAlt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover object-center"
            />
          ) : (
            <div
              role="img"
              aria-label={afterAlt}
              className="flex h-full w-full flex-col items-end justify-end gap-2 p-6 text-right text-espresso"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/20 bg-ivory/55">
                <Sparkles className="h-4 w-4 text-espresso/85" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="max-w-[16ch] text-xs font-semibold tracking-[0.06em] uppercase text-espresso/90">
                {afterLabel}
              </span>
            </div>
          )}
        </div>

        {/* Clipped overlay layer: BEFORE */}
        <div
          className="absolute inset-0 bg-nude"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {beforeImage ? (
            <Image
              src={beforeImage}
              alt={beforeAlt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover object-center"
            />
          ) : (
            <div
              role="img"
              aria-label={beforeAlt}
              className="flex h-full w-full flex-col items-start justify-end gap-2 p-6 text-left text-espresso"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/20 bg-white/80">
                <Sun className="h-4 w-4 text-espresso/80" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="max-w-[16ch] text-xs font-semibold tracking-[0.06em] uppercase text-espresso/85">
                {beforeLabel}
              </span>
            </div>
          )}
        </div>

        {/* Corner tags */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/92 px-3 py-1 text-xs font-medium text-espresso shadow-[var(--shadow-soft)]"
        >
          Before
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 rounded-full bg-espresso/92 px-3 py-1 text-xs font-medium text-ivory shadow-[var(--shadow-soft)]"
        >
          After
        </span>

        {/* Divider line & visual handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-ivory shadow-[var(--shadow-soft)]"
          style={{ left: `${position}%` }}
        >
          <span className="absolute top-1/2 left-1/2 inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-nude bg-white text-espresso shadow-[var(--shadow-popover)]">
            <MoveHorizontal className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </div>

        {/* Native range input spanning the entire frame for mouse, touch, and keyboard */}
        <label htmlFor={inputId} className="sr-only">
          Compare before and after for {title}
        </label>
        <input
          id={inputId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          data-swipe-ignore="true"
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-valuetext={`${position}% before shown`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-100 focus-visible:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-espresso"
        />
      </div>

      <div className="flex items-center justify-between text-xs text-espresso-muted">
        <span>Drag or use left / right arrow keys to compare</span>
        <span className="tabular-nums font-medium text-espresso">{position}% before</span>
      </div>
    </div>
  );
}
