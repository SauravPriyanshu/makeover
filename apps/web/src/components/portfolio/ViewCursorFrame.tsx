'use client';

import React, { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ViewCursorFrameProps {
  children: React.ReactNode;
  className?: string;
  label?: string;
  'data-card-media'?: string;
}

/**
 * Shared frosted cursor lens for clickable look photos across the site
 * (`/portfolio`, `/find-your-look`, `/saved`, `/bridal`, `/party`).
 * - Active strictly over photo areas on fine-pointer mouse devices (never controls).
 * - Driven strictly by GPU `transform: translate3d(...)` with zero layout writes.
 * - Purely decorative (`aria-hidden="true"`).
 */
export function ViewCursorFrame({
  children,
  className,
  label = 'View',
  'data-card-media': dataCardMedia,
}: ViewCursorFrameProps) {
  const pillRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  function updatePosition(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (pillRef.current) {
      pillRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
    if (!active) setActive(true);
  }

  function handleLeave() {
    setActive(false);
  }

  return (
    <div
      data-card-media={dataCardMedia}
      onPointerEnter={updatePosition}
      onPointerMove={updatePosition}
      onPointerLeave={handleLeave}
      className={cn('relative overflow-hidden md:cursor-none', className)}
    >
      {children}

      <span
        ref={pillRef}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-0 left-0 z-10 hidden items-center gap-1 rounded-full border border-espresso/12 bg-ivory/92 px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.06em] text-espresso shadow-[var(--shadow-popover)] backdrop-blur-[10px] transition-opacity duration-200 ease-[var(--ease-silk)] will-change-transform md:inline-flex',
          active ? 'opacity-100' : 'opacity-0',
        )}
      >
        <span>{label}</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-bronze-deep" strokeWidth={1.75} />
      </span>
    </div>
  );
}
