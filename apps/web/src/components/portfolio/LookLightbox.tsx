'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { LookDetailResponse } from '@makeover/shared';
import { LookDetailView } from './LookDetailView';
import { useLenisControl } from '@/components/motion/SmoothScrollProvider';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface LookLightboxProps {
  detail: LookDetailResponse;
}

/**
 * Accessible intercepting-route lightbox for /portfolio/[slug].
 * - Focus trap (Tab / Shift+Tab)
 * - Esc closes & returns focus to the originating portfolio card
 * - ArrowLeft / ArrowRight + touch swipe switch looks via router.replace (single Back step)
 */
export function LookLightbox({ detail }: LookLightboxProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const originSlugRef = useRef<string>(detail.look.slug);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const { pause, resume } = useLenisControl();

  const handleClose = useCallback(() => {
    let originSlug = originSlugRef.current;
    try {
      const raw = window.sessionStorage.getItem('aanya_portfolio_scroll');
      if (raw) {
        const parsed = JSON.parse(raw) as { slug?: string };
        if (parsed.slug) originSlug = parsed.slug;
      }
    } catch {
      // Ignore storage errors.
    }
    router.back();
    // Restore focus to the exact portfolio card once the dialog unmounts.
    window.setTimeout(() => {
      const card = document.querySelector<HTMLElement>(`[data-look-card="${originSlug}"]`);
      card?.focus();
    }, 100);
  }, [router]);

  const navigateToSlug = useCallback(
    (slug: string | null) => {
      if (!slug) return;
      router.replace(`/portfolio/${slug}`, { scroll: false });
    },
    [router],
  );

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

  // Keyboard navigation & focus trap
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      // Skip arrow navigation when user is manipulating the before/after range slider or typing.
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

    // Require predominantly horizontal swipe >= 56px
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx > 0 && detail.prevSlug) {
      navigateToSlug(detail.prevSlug);
    } else if (dx < 0 && detail.nextSlug) {
      navigateToSlug(detail.nextSlug);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 lg:p-8"
      role="presentation"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleClose}
        aria-hidden="true"
        className="fixed inset-0 bg-scrim backdrop-blur-[2px]"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Look detail: ${detail.look.title}`}
        tabIndex={-1}
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-[var(--radius-card)] border border-sand bg-white shadow-[var(--shadow-popover)]"
      >
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-sand bg-ivory/80 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToSlug(detail.prevSlug)}
              disabled={!detail.prevSlug}
              aria-label="Previous look"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 bg-white text-espresso transition-colors hover:border-espresso hover:bg-sand/50 focus-visible:outline-2 focus-visible:outline-espresso disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigateToSlug(detail.nextSlug)}
              disabled={!detail.nextSlug}
              aria-label="Next look"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-field-border/60 bg-white text-espresso transition-colors hover:border-espresso hover:bg-sand/50 focus-visible:outline-2 focus-visible:outline-espresso disabled:opacity-40"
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

        {/* Scrollable body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <LookDetailView
            look={detail.look}
            related={detail.related}
            mode="modal"
            onNavigate={(slug) => navigateToSlug(slug)}
          />
        </div>
      </motion.div>
    </div>
  );
}
