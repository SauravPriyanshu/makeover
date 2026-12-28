'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { EditorialGalleryItem } from '@makeover/shared';
import { MediaFrame } from '@/components/ui';

export interface HorizontalGalleryProps {
  items: EditorialGalleryItem[];
}

/**
 * Editorial horizontal showcase.
 * Desktop uses GSAP + ScrollTrigger pinned horizontal movement (respecting prefers-reduced-motion).
 * Mobile / tablet scroll naturally via horizontal snap without pinning.
 */
export function HorizontalGallery({ items }: HorizontalGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {};
        if (!isDesktop || reduceMotion) return;

        const getScrollDistance = () => Math.max(0, track.scrollWidth - section.clientWidth + 64);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top+=72',
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      },
    );

    return () => mm.revert();
  }, [items]);

  return (
    <div ref={sectionRef} className="overflow-x-clip py-4">
      <div
        ref={trackRef}
        role="region"
        aria-label="Campaign and stage gallery"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-gold lg:w-max lg:overflow-visible lg:pb-0"
      >
        {items.map((item, idx) => (
          <figure
            key={item.id}
            className="w-[82vw] max-w-[380px] shrink-0 snap-start space-y-3 lg:w-[360px] xl:w-[400px]"
          >
            <MediaFrame
              src={item.image}
              alt={item.alt}
              label={item.imageLabel}
              aspect={item.aspect === 'landscape' ? 'editorial' : item.aspect}
              sizes="(max-width: 1024px) 82vw, 400px"
            />
            <figcaption className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs font-medium tracking-[0.08em] uppercase text-gold">
                <span>{item.category}</span>
                <span className="tabular-nums">0{idx + 1}</span>
              </div>
              <p className="font-serif text-2xl leading-snug text-ivory">{item.title}</p>
              <p className="text-sm text-ivory/80">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-xs text-gold lg:hidden">Swipe horizontally to explore frames →</p>
    </div>
  );
}
