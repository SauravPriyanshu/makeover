'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ParallaxProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

/**
 * Scroll-scrubbed vertical parallax obeying "one element, one animation owner":
 * - Outer container clips overflow.
 * - Inner layer (`data-motion="parallax-layer"`) is 112% tall (-top-[6%]) so
 *   scrubbed travel (~6% desktop, ~3% mobile) never reveals empty edges.
 * - Uses useGSAP for automatic cleanup on navigation and skips reduced motion.
 */
export function Parallax({ children, className, innerClassName }: ParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const layer = container.querySelector<HTMLElement>('[data-motion="parallax-layer"]');
      if (!layer) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          noPreference: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { isDesktop, noPreference } = context.conditions ?? {};
          if (!noPreference) return;

          // Total travel = 6% on desktop (-3% to +3%), 3% on phones (-1.5% to +1.5%).
          const travel = isDesktop ? 3 : 1.5;

          gsap.fromTo(
            layer,
            { yPercent: -travel },
            {
              yPercent: travel,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className={cn('relative overflow-hidden', className)}>
      <div
        data-motion="parallax-layer"
        className={cn('relative -top-[6%] h-[112%] w-full will-change-transform', innerClassName)}
      >
        {children}
      </div>
    </div>
  );
}
