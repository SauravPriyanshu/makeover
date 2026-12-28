'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LookDetailResponse } from '@makeover/shared';
import { LookDetailView } from './LookDetailView';
import { useLenisControl } from '@/components/motion/SmoothScrollProvider';
import type { LookCardOriginRect } from './LookCard';

gsap.registerPlugin(Flip);

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SCROLL_KEY = 'aanya_portfolio_scroll';

export interface LookLightboxProps {
  detail: LookDetailResponse;
}

interface StoredOrigin {
  url?: string;
  y?: number;
  slug?: string;
  originRect?: LookCardOriginRect;
  openAnimated?: boolean;
}

function readStoredOrigin(): StoredOrigin {
  try {
    const raw = window.sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredOrigin;
  } catch {
    return {};
  }
}

function markOpenAnimated(stored: StoredOrigin): void {
  try {
    window.sessionStorage.setItem(
      SCROLL_KEY,
      JSON.stringify({ url: stored.url, y: stored.y, slug: stored.slug, openAnimated: true }),
    );
  } catch {
    // Ignore storage errors.
  }
}

async function decodeImage(src: string | null | undefined): Promise<void> {
  if (!src) return;
  try {
    const img = new window.Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      await img.decode();
    }
  } catch {
    // Ignore decode failures; still show lightbox gracefully.
  }
}

/**
 * Magazine-spread intercepting-route lightbox on ivory:
 * - Photo left, details right; stacked on phones.
 * - Opens via GSAP Flip (0.8s, power3.inOut) after decoding the image; details arrive at 2/3.
 * - Close / Esc shrinks back into the originating card (0.55s) then calls router.back().
 * - Prev / Next: 0.3s crossfade, arrow keys & swipe, neighbour preload, router.replace.
 * - Ignores repeat clicks / keys while animating; traps focus, returns focus, stops Lenis.
 */
export function LookLightbox({ detail }: LookLightboxProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const originSlugRef = useRef<string>(detail.look.slug);
  const isAnimatingRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hasPlayedOpenRef = useRef<boolean>(false);
  const [closing, setClosing] = useState(false);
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

  // Preload related & neighbour look images so prev/next switches are instant.
  useEffect(() => {
    detail.related.forEach((item) => {
      if (item.image) {
        const img = new window.Image();
        img.src = item.image;
      }
    });

    const neighbours = [detail.prevSlug, detail.nextSlug].filter((s): s is string => Boolean(s));
    neighbours.forEach((slug) => {
      router.prefetch(`/portfolio/${slug}`);
      fetch(`/api/looks/${encodeURIComponent(slug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json: LookDetailResponse | null) => {
          if (json?.look?.image) {
            const img = new window.Image();
            img.src = json.look.image;
          }
        })
        .catch(() => {
          // Non-blocking preload.
        });
    });
  }, [detail.nextSlug, detail.prevSlug, detail.related, router]);

  // Open animation via GSAP Flip (0.8s, power3.inOut) with details arriving at 2/3 (0.53s).
  // StrictMode-safe: always restores media/details opacity on cleanup, and marks openAnimated
  // only once the animation genuinely completes.
  useEffect(() => {
    if (hasPlayedOpenRef.current) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stored = readStoredOrigin();
    if (stored.slug) originSlugRef.current = stored.slug;
    const originRect = stored.originRect;
    const container = contentRef.current;

    // Only play the Flip grow-from-card animation on initial open, never when switching prev/next.
    if (reduced || stored.openAnimated || !originRect || !container || !detail.look.image) {
      hasPlayedOpenRef.current = true;
      return;
    }

    const mediaEl = container.querySelector<HTMLElement>('[data-lightbox-media="true"]');
    const detailsEl = container.querySelector<HTMLElement>('[data-lightbox-details="true"]');
    if (!mediaEl) return;

    const targetRect = mediaEl.getBoundingClientRect();
    if (targetRect.width <= 0 || targetRect.height <= 0) {
      hasPlayedOpenRef.current = true;
      return;
    }

    let cancelled = false;
    let clone: HTMLImageElement | null = null;
    let detailsTween: gsap.core.Tween | null = null;
    let flipTween: gsap.core.Timeline | null = null;

    isAnimatingRef.current = true;
    gsap.set(mediaEl, { opacity: 0 });
    if (detailsEl) gsap.set(detailsEl, { opacity: 0, y: 18 });

    const revealImmediately = () => {
      gsap.set(mediaEl, { clearProps: 'opacity,transform' });
      if (detailsEl) gsap.set(detailsEl, { clearProps: 'opacity,transform' });
      clone?.remove();
      clone = null;
      isAnimatingRef.current = false;
    };

    void decodeImage(detail.look.image)
      .then(() => {
        if (cancelled) {
          revealImmediately();
          return;
        }

        const freshRect = mediaEl.getBoundingClientRect();
        if (freshRect.width <= 0 || freshRect.height <= 0) {
          revealImmediately();
          return;
        }

        clone = document.createElement('img');
        clone.src = detail.look.image ?? '';
        clone.alt = '';
        clone.setAttribute('aria-hidden', 'true');
        Object.assign(clone.style, {
          position: 'fixed',
          top: `${freshRect.top}px`,
          left: `${freshRect.left}px`,
          width: `${freshRect.width}px`,
          height: `${freshRect.height}px`,
          objectFit: 'cover',
          objectPosition: '50% 20%',
          borderRadius: '16px',
          zIndex: '60',
          pointerEvents: 'none',
          boxShadow: '0 24px 60px -20px rgba(30,27,24,0.28)',
        });
        document.body.appendChild(clone);

        const endState = Flip.getState(clone);
        gsap.set(clone, {
          top: originRect.top,
          left: originRect.left,
          width: originRect.width,
          height: originRect.height,
          borderRadius: originRect.borderRadius || '16px',
        });

        // Morph clone from clicked card into magazine spread frame (0.8s, power3.inOut)
        flipTween = Flip.to(endState, {
          targets: clone,
          duration: 0.8,
          ease: 'power3.inOut',
          onComplete: () => {
            hasPlayedOpenRef.current = true;
            markOpenAnimated(stored);
            gsap.set(mediaEl, { clearProps: 'opacity,transform' });
            clone?.remove();
            clone = null;
            isAnimatingRef.current = false;
          },
        });

        // Details arrive two-thirds of the way through (0.53s)
        if (detailsEl) {
          detailsTween = gsap.to(detailsEl, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            delay: 0.53,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }
      })
      .catch(() => {
        revealImmediately();
      });

    return () => {
      cancelled = true;
      flipTween?.kill();
      detailsTween?.kill();
      revealImmediately();
    };
  }, [detail.look.image]);

  const handleClose = useCallback(() => {
    if (isAnimatingRef.current || closing) return;

    const stored = readStoredOrigin();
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
      }, 100);
    };

    if (reduced || !mediaEl || !cardMedia || !detail.look.image) {
      finishClose();
      return;
    }

    isAnimatingRef.current = true;
    setClosing(true);

    const startRect = mediaEl.getBoundingClientRect();
    const endRect = cardMedia.getBoundingClientRect();

    const clone = document.createElement('img');
    clone.src = detail.look.image;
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
    });
    document.body.appendChild(clone);

    gsap.set(mediaEl, { opacity: 0 });
    if (detailsEl) {
      gsap.to(detailsEl, { opacity: 0, y: 12, duration: 0.18, ease: 'power2.in' });
    }
    if (dialogRef.current) {
      gsap.to(dialogRef.current, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    }

    // Pure transform-based shrink animation (no top/left/width/height tweening).
    const dx = endRect.left - startRect.left;
    const dy = endRect.top - startRect.top;
    const sx = startRect.width > 0 ? endRect.width / startRect.width : 1;
    const sy = startRect.height > 0 ? endRect.height / startRect.height : 1;

    Object.assign(clone.style, {
      transformOrigin: 'top left',
      willChange: 'transform',
    });

    gsap.to(clone, {
      x: dx,
      y: dy,
      scaleX: sx,
      scaleY: sy,
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => {
        clone.remove();
        isAnimatingRef.current = false;
        finishClose();
      },
    });
  }, [closing, detail.look.image, router]);

  const navigateToSlug = useCallback(
    (slug: string | null) => {
      if (!slug || isAnimatingRef.current || closing) return;
      isAnimatingRef.current = true;
      router.replace(`/portfolio/${slug}`, { scroll: false });
      window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, 320);
    },
    [closing, router],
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

      if (!isControl && event.key === 'ArrowLeft' && detail.prevSlug) {
        event.preventDefault();
        navigateToSlug(detail.prevSlug);
        return;
      }
      if (!isControl && event.key === 'ArrowRight' && detail.nextSlug) {
        event.preventDefault();
        navigateToSlug(detail.nextSlug);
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
  }, [detail.nextSlug, detail.prevSlug, handleClose, navigateToSlug]);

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
    if (dx > 0 && detail.prevSlug) {
      navigateToSlug(detail.prevSlug);
    } else if (dx < 0 && detail.nextSlug) {
      navigateToSlug(detail.nextSlug);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6"
      role="presentation"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: closing ? 0.25 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleClose}
        aria-hidden="true"
        className="fixed inset-0 bg-scrim backdrop-blur-[2px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Look detail: ${detail.look.title}`}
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
              onClick={() => navigateToSlug(detail.prevSlug)}
              disabled={!detail.prevSlug}
              aria-label="Previous look"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 bg-ivory text-espresso transition-colors hover:border-espresso hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigateToSlug(detail.nextSlug)}
              disabled={!detail.nextSlug}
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

        {/* Ivory magazine spread body with 0.3s crossfade between prev/next looks */}
        <div
          ref={contentRef}
          data-lenis-prevent
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={detail.look.slug}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }}
            >
              <LookDetailView
                look={detail.look}
                related={detail.related}
                mode="modal"
                onNavigate={(slug) => navigateToSlug(slug)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
