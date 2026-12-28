'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText, useGSAP);
const SILK_EASE = CustomEase.create('silk', '0.22, 1, 0.36, 1');

export interface HeadingRevealProps {
  children: React.ReactNode;
  as?: 'h2' | 'h3';
  id?: string;
  className?: string;
}

/**
 * GSAP SplitText line-mask reveal:
 * - Waits for web fonts (`document.fonts.ready`) before splitting lines.
 * - Uses SplitText v3.15 built-in `mask: 'lines'`, `autoSplit: true`, and `aria: 'auto'`
 *   so screen readers receive the intact heading text verbatim.
 * - Lines rise cleanly, 80ms apart, once at 15% visible (top 85%).
 * - Skips entirely under prefers-reduced-motion; stays visible if JavaScript fails.
 */
export function HeadingReveal({
  children,
  as: Tag = 'h2',
  id,
  className,
}: HeadingRevealProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = headingRef.current;
      if (!el) return;

      let cancelled = false;
      let splitInstance: SplitText | null = null;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const init = () => {
          if (cancelled || !headingRef.current) return;
          splitInstance = SplitText.create(headingRef.current, {
            type: 'lines',
            mask: 'lines',
            aria: 'auto',
            autoSplit: true,
            onSplit(self) {
              return gsap.fromTo(
                self.lines,
                { yPercent: 105 },
                {
                  yPercent: 0,
                  duration: 0.9,
                  stagger: 0.08,
                  ease: SILK_EASE,
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    once: true,
                  },
                },
              );
            },
          });
        };

        if (document.fonts?.ready) {
          void document.fonts.ready.then(init);
        } else {
          init();
        }
      });

      return () => {
        cancelled = true;
        splitInstance?.revert();
        mm.revert();
      };
    },
    { scope: headingRef },
  );

  return (
    <Tag ref={headingRef} id={id} className={cn(className)}>
      {children}
    </Tag>
  );
}
