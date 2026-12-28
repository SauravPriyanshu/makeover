'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LookDetailResponse } from '@makeover/shared';
import { LookDetailView } from './LookDetailView';
import { useLenisControl } from '@/components/motion/SmoothScrollProvider';
import { markLookOriginAnimated, readLookOrigin } from '@/lib/lookOrigin';

gsap.registerPlugin(CustomEase);
const SILK_EASE = CustomEase.create('silk-lightbox', '0.22, 1, 0.36, 1');
const SILK_ARRAY = [0.22, 1, 0.36, 1] as const;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface LookLightboxProps {
  detail: LookDetailResponse;
}

/**
 * Luxury magazine-spread lightbox (intercepting route):
 * - Opens immediately from clicked card via pure GPU transform (0.46s, ease-silk),
 *   gradual scrim + 8px backdrop blur, details rising gently at 0.16s.
 * - Closes smoothly back into the originating card (0.34s, ease-silk) via pure transform,
 *   preserving exact scroll position and returning keyboard focus to the card.
 * - Preloads adjacent looks into a local client cache so Next/Prev arrows & swipes
 *   slide directionally (±24px, 0.3s) with zero server roundtrip lag.
 * - StrictMode-safe: always restores media/details opacity on cleanup.
 */
export function LookLightbox({ detail: initialDetail }: LookLightboxProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const originSlugRef = useRef<string>(initialDetail.look.slug);
  const isClosingRef = useRef(false);
  const hasPlayedOpenRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const detailCacheRef = useRef<Map<string, LookDetailResponse>>(
    new Map([[initialDetail.look.slug, initialDetail]]),
  );

  const [activeDetail, setActiveDetail] = useState<LookDetailResponse>(initialDetail);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [closing, setClosing] = useState(false);
  const [switchingSlug, setSwitchingSlug] = useState<string | null>(null);
  const { pause, resume } = useLenisControl();

  // Body scroll lock + Lenis pause + initial focus
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pause();
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      resume();
    };
  }, [pause, resume]);

  // Preload adjacent look JSON + images into client cache for instant arrow switches.
  useEffect(() => {
    const cache = detailCacheRef.current;
    cache.set(activeDetail.look.slug, activeDetail);

    activeDetail.related.forEach((item) => {
      if (item.image) {
        const img = new window.Image();
        img.src = item.image;
      }
    });

    const neighbours = [activeDetail.prevSlug, activeDetail.nextSlug].filter(
      (s): s is string => Boolean(s),
    );
    neighbours.forEach((slug) => {
      if (cache.has(slug)) return;
      fetch(`/api/looks/${encodeURIComponent(slug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json: LookDetailResponse | null) => {
          if (!json?.look) return;
          cache.set(slug, json);
          if (json.look.image) {
            const img = new window.Image();
            img.src = json.look.image;
          }
        })
        .catch(() => {
          // Non-blocking preload.
        });
    });
  }, [activeDetail]);

  // Pure-transform open animation (0.46s, ease-silk) from clicked thumbnail rect.
  // Never blocks waiting for decode() on already-painted thumbnails; StrictMode-safe.
  useEffect(() => {
    if (hasPlayedOpenRef.current) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stored = readLookOrigin();
    if (stored.slug) originSlugRef.current = stored.slug;
    const originRect = stored.originRect;
    const container = contentRef.current;

    if (reduced || stored.openAnimated || !originRect || !container || !initialDetail.look.image) {
      hasPlayedOpenRef.current = true;
      return;
    }

    const mediaEl = container.querySelector<HTMLElement>('[data-lightbox-media="true"]');
    const detailsEl = container.querySelector<HTMLElement>('[data-lightbox-details="true"]');
    if (!mediaEl) {
      hasPlayedOpenRef.current = true;
      return;
    }

    const targetRect = mediaEl.getBoundingClientRect();
    if (targetRect.width <= 0 || targetRect.height <= 0) {
      hasPlayedOpenRef.current = true;
      return;
    }

    let clone: HTMLImageElement | null = null;
    let cloneTween: gsap.core.Tween | null = null;
    let detailsTween: gsap.core.Tween | null = null;
    let dialogTween: gsap.core.Tween | null = null;

    const cleanupStyles = () => {
      gsap.set(mediaEl, { clearProps: 'opacity,transform' });
      if (detailsEl) gsap.set(detailsEl, { clearProps: 'opacity,transform' });
      if (dialogRef.current) gsap.set(dialogRef.current, { clearProps: 'opacity,transform' });
      clone?.remove();
      clone = null;
    };

    // Start immediately from thumbnail position using pure transform (zero top/left/width/height tween).
    gsap.set(mediaEl, { opacity: 0 });
    if (detailsEl) gsap.set(detailsEl, { opacity: 0, y: 12 });
    if (dialogRef.current) {
      dialogTween = gsap.fromTo(
        dialogRef.current,
        { scale: 0.97, opacity: 0.92 },
        { scale: 1, opacity: 1, duration: 0.42, ease: SILK_EASE, clearProps: 'opacity,transform' },
      );
    }

    clone = document.createElement('img');
    clone.src = initialDetail.look.image;
    clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    Object.assign(clone.style, {
      position: 'fixed',
      top: `${targetRect.top}px`,
      left: `${targetRect.left}px`,
      width: `${targetRect.width}px`,
      height: `${targetRect.height}px`,
      objectFit: 'cover',
      objectPosition: '50% 20%',
      borderRadius: originRect.borderRadius || '16px',
      zIndex: '60',
      pointerEvents: 'none',
      transformOrigin: 'top left',
      willChange: 'transform',
      boxShadow: '0 22px 56px -18px rgba(30,27,24,0.28)',
    });
    document.body.appendChild(clone);

    const startX = originRect.left - targetRect.left;
    const startY = originRect.top - targetRect.top;
    const startScaleX = originRect.width / targetRect.width;
    const startScaleY = originRect.height / targetRect.height;

    cloneTween = gsap.fromTo(
      clone,
      { x: startX, y: startY, scaleX: startScaleX, scaleY: startScaleY },
      {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.46,
        ease: SILK_EASE,
        onComplete: () => {
          hasPlayedOpenRef.current = true;
          markLookOriginAnimated(stored);
          cleanupStyles();
        },
      },
    );

    if (detailsEl) {
      detailsTween = gsap.to(detailsEl, {
        opacity: 1,
        y: 0,
        duration: 0.36,
        delay: 0.16,
        ease: SILK_EASE,
        clearProps: 'opacity,transform',
      });
    }

    return () => {
      cloneTween?.kill();
      detailsTween?.kill();
      dialogTween?.kill();
      cleanupStyles();
    };
  }, [initialDetail.look.image]);

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setClosing(true);

    const stored = readLookOrigin();
    const originSlug = stored.slug ?? originSlugRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mediaEl = contentRef.current?.querySelector<HTMLElement>('[data-lightbox-media="true"]');
    const detailsEl = contentRef.current?.querySelector<HTMLElement>('[data-lightbox-details="true"]');
    const cardMedia = document.querySelector<HTMLElement>(
      `[data-look-card="${originSlug}"] [data-card-media="true"]`,
    );

    const finishClose = () => {
      router.back();
      window.setTimeout(() => {
        const card = document.querySelector<HTMLElement>(`[data-look-card="${originSlug}"]`);
        card?.focus();
      }, 80);
    };

    if (reduced || !mediaEl || !cardMedia || !activeDetail.look.image) {
      finishClose();
      return;
    }

    const startRect = mediaEl.getBoundingClientRect();
    const endRect = cardMedia.getBoundingClientRect();

    const clone = document.createElement('img');
    clone.src = activeDetail.look.image;
    clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    Object.assign(clone.style, {
      position: 'fixed',
      top: `${startRect.top}px`,
      left: `${startRect.left}px`,
      width: `${startRect.width}px`,
      height: `${startRect.height}px`,
      objectFit: 'cover',
      objectPosition: '50% 20%',
      borderRadius: '16px',
      zIndex: '60',
      pointerEvents: 'none',
      transformOrigin: 'top left',
      willChange: 'transform',
    });
    document.body.appendChild(clone);

    gsap.set(mediaEl, { opacity: 0 });
    if (detailsEl) {
      gsap.to(detailsEl, { opacity: 0, y: 8, duration: 0.16, ease: 'power2.in' });
    }
    if (dialogRef.current) {
      gsap.to(dialogRef.current, { opacity: 0, scale: 0.98, duration: 0.26, ease: 'power2.in' });
    }

    const dx = endRect.left - startRect.left;
    const dy = endRect.top - startRect.top;
    const sx = startRect.width > 0 ? endRect.width / startRect.width : 1;
    const sy = startRect.height > 0 ? endRect.height / startRect.height : 1;

    gsap.to(clone, {
      x: dx,
      y: dy,
      scaleX: sx,
      scaleY: sy,
      duration: 0.34,
      ease: SILK_EASE,
      onComplete: () => {
        clone.remove();
        finishClose();
      },
    });
  }, [activeDetail.look.image, router]);

  const navigateToSlug = useCallback(
    async (slug: string | null, dir: 1 | -1 = 1) => {
      if (!slug || isClosingRef.current || slug === activeDetail.look.slug) return;
      setDirection(dir);

      const cached = detailCacheRef.current.get(slug);
      if (cached) {
        setActiveDetail(cached);
        window.history.replaceState(null, '', `/portfolio/${slug}`);
        return;
      }

      setSwitchingSlug(slug);
      try {
        const res = await fetch(`/api/looks/${encodeURIComponent(slug)}`);
        if (!res.ok) return;
        const json = (await res.json()) as LookDetailResponse;
        detailCacheRef.current.set(slug, json);
        setActiveDetail(json);
        window.history.replaceState(null, '', `/portfolio/${slug}`);
      } finally {
        setSwitchingSlug(null);
      }
    },
    [activeDetail.look.slug],
  );

  // Keyboard navigation & focus trap
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      const target = event.target as HTMLElement | null;
      const isControl =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (!isControl && event.key === 'ArrowLeft' && activeDetail.prevSlug) {
        event.preventDefault();
        void navigateToSlug(activeDetail.prevSlug, -1);
        return;
      }
      if (!isControl && event.key === 'ArrowRight' && activeDetail.nextSlug) {
        event.preventDefault();
        void navigateToSlug(activeDetail.nextSlug, 1);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        if (event.shiftKey) {
          if (document.activeElement === first || document.activeElement === dialogRef.current) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeDetail.nextSlug, activeDetail.prevSlug, handleClose, navigateToSlug]);

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-swipe-ignore="true"]')) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (!touchStartRef.current) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx > 0 && activeDetail.prevSlug) {
      void navigateToSlug(activeDetail.prevSlug, -1);
    } else if (dx < 0 && activeDetail.nextSlug) {
      void navigateToSlug(activeDetail.nextSlug, 1);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6"
      role="presentation"
    >
      <motion.div
        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
        animate={{
          opacity: closing ? 0 : 1,
          backdropFilter: closing ? 'blur(0px)' : 'blur(8px)',
        }}
        transition={{ duration: closing ? 0.28 : 0.36, ease: SILK_ARRAY }}
        onClick={handleClose}
        aria-hidden="true"
        className="fixed inset-0 bg-scrim"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Look detail: ${activeDetail.look.title}`}
        tabIndex={-1}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 flex h-full w-full max-w-6xl flex-col overflow-hidden bg-ivory shadow-[var(--shadow-popover)] sm:h-auto sm:max-h-[94vh] sm:rounded-[var(--radius-card)] sm:border sm:border-sand"
      >
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-sand bg-ivory px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void navigateToSlug(activeDetail.prevSlug, -1)}
              disabled={!activeDetail.prevSlug || Boolean(switchingSlug)}
              aria-label="Previous look"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 bg-ivory text-espresso transition-colors hover:border-espresso hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => void navigateToSlug(activeDetail.nextSlug, 1)}
              disabled={!activeDetail.nextSlug || Boolean(switchingSlug)}
              aria-label="Next look"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 bg-ivory text-espresso transition-colors hover:border-espresso hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <span className="hidden pl-2 text-xs text-espresso-muted sm:inline">
              Use arrow keys or swipe · Esc to close
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close look lightbox"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso"
          >
            <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        {/* Ivory magazine spread body with directional slide + fade between looks */}
        <div
          ref={contentRef}
          data-lenis-prevent
          className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeDetail.look.slug}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{
                opacity: 1,
                x: 0,
                transition: { duration: 0.3, ease: SILK_ARRAY },
              }}
              exit={{
                opacity: 0,
                x: direction * -20,
                transition: { duration: 0.16, ease: SILK_ARRAY },
              }}
            >
              <LookDetailView
                look={activeDetail.look}
                related={activeDetail.related}
                mode="modal"
                onNavigate={(slug) => void navigateToSlug(slug, 1)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
