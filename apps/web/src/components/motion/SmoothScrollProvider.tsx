'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface LenisControlContextValue {
  pause: () => void;
  resume: () => void;
}

const noop = () => {};

const LenisControlContext = createContext<LenisControlContextValue>({
  pause: noop,
  resume: noop,
});

export function useLenisControl(): LenisControlContextValue {
  return useContext(LenisControlContext);
}

const HEADER_OFFSET = -84;

export interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

/**
 * Public-site smooth scrolling powered by Lenis and synced to GSAP ScrollTrigger.
 * - Keeps native touch scrolling (syncTouch: false).
 * - Does not start when prefers-reduced-motion: reduce is active.
 * - Accounts for fixed header height on in-page anchor links.
 * - Exposes ref-counted pause()/resume() for menus, modals, and lightboxes.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const pauseCountRef = useRef(0);

  const pause = useCallback(() => {
    pauseCountRef.current += 1;
    lenisRef.current?.stop();
  }, []);

  const resume = useCallback(() => {
    pauseCountRef.current = Math.max(0, pauseCountRef.current - 1);
    if (pauseCountRef.current === 0) {
      lenisRef.current?.start();
    }
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    let destroyed = false;
    let cleanupFns: (() => void) | undefined;

    // Defer Lenis + ScrollTrigger boot until after initial paint/hydration so LCP & TBT stay fast.
    const startLenis = () => {
      if (destroyed || mediaQuery.matches) return;

      const lenis = new Lenis({
        smoothWheel: true,
        syncTouch: false,
        anchors: false,
      });
      lenisRef.current = lenis;

      if (pauseCountRef.current > 0) {
        lenis.stop();
      }

      lenis.on('scroll', ScrollTrigger.update);

      const tick = (time: number) => {
        // GSAP ticker passes seconds; Lenis expects milliseconds.
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Handle in-page anchor links with header offset.
      const onAnchorClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const anchor = (event.target as Element | null)?.closest('a[href^="#"]');
        if (!anchor) return;
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;

        event.preventDefault();
        lenis.scrollTo(target, { offset: HEADER_OFFSET });
      };

      document.addEventListener('click', onAnchorClick);

      // Stop Lenis cleanly if the user toggles reduced motion while visiting.
      const onMotionChange = (e: MediaQueryListEvent) => {
        if (e.matches) {
          lenis.stop();
        } else if (pauseCountRef.current === 0) {
          lenis.start();
        }
      };
      mediaQuery.addEventListener('change', onMotionChange);

      cleanupFns = () => {
        mediaQuery.removeEventListener('change', onMotionChange);
        document.removeEventListener('click', onAnchorClick);
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    };

    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(startLenis, { timeout: 600 })
        : window.setTimeout(startLenis, 120);

    return () => {
      destroyed = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      cleanupFns?.();
    };
  }, []);

  const value = useMemo(() => ({ pause, resume }), [pause, resume]);

  return (
    <LenisControlContext.Provider value={value}>{children}</LenisControlContext.Provider>
  );
}
