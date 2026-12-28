'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(CustomEase, ScrollTrigger, useGSAP);
const SILK_EASE = CustomEase.create('silk', '0.22, 1, 0.36, 1');

export interface HairlineRuleProps {
  className?: string;
}

/**
 * Editorial bronze hairline that draws left-to-right once its section enters view.
 * Stays visible if JS fails or prefers-reduced-motion is active.
 */
export function HairlineRule({ className }: HairlineRuleProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          el,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.85,
            ease: SILK_EASE,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('h-px w-16 origin-left bg-bronze', className)}
    />
  );
}
