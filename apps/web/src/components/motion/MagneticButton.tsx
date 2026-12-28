'use client';

import React, { useRef } from 'react';
import { cn } from '@/lib/cn';

export interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum pointer lean in pixels (clamped to <= 6px) */
  maxOffset?: number;
}

/**
 * Subtle magnetic hover lean for primary desktop CTAs.
 * - Fine-pointer desktop only; honours prefers-reduced-motion.
 * - Clamped strictly to at most 6px and never delays or intercepts clicks.
 */
export function MagneticButton({ children, className, maxOffset = 6 }: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const limit = Math.min(6, Math.max(0, maxOffset));

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * limit;
    const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * limit;
    const clampedX = Math.max(-limit, Math.min(limit, dx));
    const clampedY = Math.max(-limit, Math.min(limit, dy));
    el.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
  }

  function handlePointerLeave() {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'inline-flex transition-transform duration-[var(--duration-hover)] ease-[var(--ease-silk)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
