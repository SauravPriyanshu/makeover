'use client';

import React, { useCallback, useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Sparkles, Sun } from 'lucide-react';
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

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/**
 * Accessible before/after comparison slider.
 * - Both images fill the same 4:5 box (by default) with identical object-position (50% 20%).
 * - Top image clipped via clip-path driven by CSS variable `--ba-pos` (zero React re-renders per move).
 * - 1px ivory hairline with 48px frosted round handle and two thin arrows.
 * - Drag anywhere with pointer events (`touch-action: pan-y` keeps vertical page scroll intact).
 * - Visually hidden native range input provides keyboard & screen-reader control with handle focus ring.
 * - One-shot hint when 60% visible: 50% -> 58% -> 44% -> 50% over 1.6s; cancels on interaction; skipped for reduced motion.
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
  const inputId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const draggingRef = useRef(false);
  const hintPlayedRef = useRef(false);
  const hintTweenRef = useRef<gsap.core.Timeline | null>(null);

  const applyPosition = useCallback((rawPercent: number) => {
    const pct = clampPercent(rawPercent);
    const rounded = Math.round(pct);
    if (boxRef.current) {
      boxRef.current.style.setProperty('--ba-pos', `${pct}%`);
    }
    if (readoutRef.current) {
      readoutRef.current.textContent = `${rounded}% before`;
    }
    if (inputRef.current) {
      inputRef.current.value = String(rounded);
      inputRef.current.setAttribute('aria-valuetext', `${rounded}% before shown`);
    }
  }, []);

  const cancelHint = useCallback(() => {
    if (hintTweenRef.current) {
      hintTweenRef.current.kill();
      hintTweenRef.current = null;
    }
  }, []);

  // One-shot hint animation when slider first reaches 60% visibility.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || hintPlayedRef.current) return;
        hintPlayedRef.current = true;
        observer.disconnect();

        const proxy = { value: 50 };
        const tl = gsap.timeline({
          onUpdate: () => applyPosition(proxy.value),
          onComplete: () => {
            hintTweenRef.current = null;
          },
        });
        tl.to(proxy, { value: 58, duration: 0.5, ease: 'sine.inOut' })
          .to(proxy, { value: 44, duration: 0.6, ease: 'sine.inOut' })
          .to(proxy, { value: 50, duration: 0.5, ease: 'sine.inOut' });
        hintTweenRef.current = tl;
      },
      { threshold: 0.6 },
    );

    observer.observe(box);
    return () => {
      observer.disconnect();
      cancelHint();
    };
  }, [applyPosition, cancelHint]);

  function updateFromClientX(clientX: number) {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applyPosition(pct);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    cancelHint();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleRangeInput(event: React.ChangeEvent<HTMLInputElement>) {
    cancelHint();
    applyPosition(Number(event.target.value));
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div
        ref={boxRef}
        data-swipe-ignore="true"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ ['--ba-pos' as string]: '50%' }}
        className={cn(
          'relative w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-[var(--radius-card)] border border-sand select-none',
          aspectClasses[aspect],
        )}
      >
        {/* Base layer: AFTER (identical 4:5 box & object-position) */}
        <div className="pointer-events-none absolute inset-0 bg-sand">
          {afterImage ? (
            <Image
              src={afterImage}
              alt={afterAlt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover object-[50%_20%]"
              draggable={false}
            />
          ) : (
            <div
              role="img"
              aria-label={afterAlt}
              className="flex h-full w-full flex-col items-end justify-end gap-2 p-6 text-right text-espresso"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/20 bg-ivory/60">
                <Sparkles className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="micro-label max-w-[16ch] font-semibold text-bronze-deep">
                {afterLabel}
              </span>
            </div>
          )}
        </div>

        {/* Clipped top layer: BEFORE (clip-path driven by --ba-pos) */}
        <div
          className="pointer-events-none absolute inset-0 bg-sand"
          style={{ clipPath: 'inset(0 calc(100% - var(--ba-pos, 50%)) 0 0)' }}
        >
          {beforeImage ? (
            <Image
              src={beforeImage}
              alt={beforeAlt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover object-[50%_20%]"
              draggable={false}
            />
          ) : (
            <div
              role="img"
              aria-label={beforeAlt}
              className="flex h-full w-full flex-col items-start justify-end gap-2 p-6 text-left text-espresso"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/20 bg-white/80">
                <Sun className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="micro-label max-w-[16ch] font-semibold text-bronze-deep">
                {beforeLabel}
              </span>
            </div>
          )}
        </div>

        {/* Corner tags */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-espresso shadow-[var(--shadow-soft)]"
        >
          Before
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 rounded-full bg-espresso/90 px-3 py-1 text-xs font-medium text-ivory shadow-[var(--shadow-soft)]"
        >
          After
        </span>

        {/* Visually hidden native range input for keyboard & screen readers */}
        <label htmlFor={inputId} className="sr-only">
          Compare before and after for {title}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={50}
          data-swipe-ignore="true"
          onChange={handleRangeInput}
          onKeyDown={cancelHint}
          aria-valuetext="50% before shown"
          className="peer sr-only"
        />

        {/* 1px ivory hairline + 48px frosted round handle driven strictly by transform */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform peer-focus-visible:[&>span>span]:ring-2 peer-focus-visible:[&>span>span]:ring-espresso peer-focus-visible:[&>span>span]:ring-offset-2 peer-focus-visible:[&>span>span]:ring-offset-ivory"
          style={{ transform: 'translateX(var(--ba-pos, 50%))' }}
        >
          <span className="relative block h-full w-px bg-ivory shadow-[var(--shadow-soft)]">
            <span className="absolute top-1/2 left-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/75 bg-ivory/72 text-espresso shadow-[var(--shadow-popover)] backdrop-blur-[12px]">
              <ChevronLeft className="-mr-0.5 h-4 w-4" strokeWidth={1.5} />
              <ChevronRight className="-ml-0.5 h-4 w-4" strokeWidth={1.5} />
            </span>
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-espresso-muted">
        <span>Drag or use left / right arrow keys to compare</span>
        <span ref={readoutRef} className="tabular-nums font-medium text-espresso">
          50% before
        </span>
      </div>
    </div>
  );
}
