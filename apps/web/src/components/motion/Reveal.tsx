'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(CustomEase, ScrollTrigger, useGSAP);
const SILK_EASE = CustomEase.create('silk', '0.22, 1, 0.36, 1');

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  delay?: number;
  /** Semantic element for the outer unclipped observer wrapper */
  as?: 'div' | 'section' | 'article' | 'figure';
}

/**
 * Scroll-triggered editorial reveal obeying "one element, one animation owner":
 * - Outer wrapper (unclipped trigger observer)
 *   - Frame node (`data-motion="reveal-frame"`): clip-path inset(10% 0 0 0) -> inset(0)
 *     - Scale node (`data-motion="reveal-scale"`): scale 1.06 -> 1
 *
 * Fires once at 15% visible (top 85%), honours prefers-reduced-motion, and leaves
 * content fully visible if JavaScript fails or hasn't executed yet.
 */
export function Reveal({
  children,
  className,
  innerClassName,
  delay = 0,
  as: Tag = 'div',
}: RevealProps) {
  const triggerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const frame = trigger.querySelector<HTMLElement>('[data-motion="reveal-frame"]');
      const scale = trigger.querySelector<HTMLElement>('[data-motion="reveal-scale"]');
      if (!frame || !scale) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger,
            start: 'top 85%',
            once: true,
          },
          defaults: {
            duration: 1.1,
            ease: SILK_EASE,
            delay,
          },
        });

        tl.fromTo(
          frame,
          { clipPath: 'inset(10% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath' },
          0,
        ).fromTo(scale, { scale: 1.06 }, { scale: 1, clearProps: 'transform' }, 0);
      });

      return () => mm.revert();
    },
    { scope: triggerRef, dependencies: [delay] },
  );

  return (
    <Tag ref={triggerRef as React.RefObject<never>} className={cn('relative', className)}>
      <div data-motion="reveal-frame" className="overflow-hidden">
        <div data-motion="reveal-scale" className={cn('will-change-transform', innerClassName)}>
          {children}
        </div>
      </div>
    </Tag>
  );
}
