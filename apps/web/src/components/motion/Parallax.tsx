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
 * - Inner layer (`data-motion="parallax-layer"`) is 118% tall (-top-[9%]) so
 *   scrubbed travel (~12% desktop, ~6% mobile) never reveals empty edges.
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

          // Total travel = 12% on desktop (-6% to +6%), 6% on phones (-3% to +3%).
          const travel = isDesktop ? 6 : 3;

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
        className={cn('relative -top-[9%] h-[118%] w-full will-change-transform', innerClassName)}
      >
        {children}
      </div>
    </div>
  );
}
