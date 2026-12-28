'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import type { LookAspect, LookHotspot } from '@makeover/shared';
import { MediaFrame } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface LookHotspotsProps {
  src: string | null;
  alt: string;
  label?: string;
  aspect: LookAspect;
  hotspots: LookHotspot[];
  priority?: boolean;
  className?: string;
}

export function LookHotspots({
  src,
  alt,
  label,
  aspect,
  hotspots,
  priority = false,
  className,
}: LookHotspotsProps) {
  const [showPins, setShowPins] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(hotspots[0]?.id ?? null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeHotspot = showPins ? hotspots.find((h) => h.id === activeId) ?? null : null;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        activeId &&
        containerRef.current?.contains(document.activeElement)
      ) {
        event.stopPropagation();
        setActiveId(null);
      }
    }
    if (activeId) {
      document.addEventListener('keydown', onKeyDown, true);
      return () => document.removeEventListener('keydown', onKeyDown, true);
    }
  }, [activeId]);

  return (
    <div ref={containerRef} className={cn('space-y-3', className)}>
      <div className="relative overflow-hidden rounded-[var(--radius-card)]">
        <MediaFrame
          src={src}
          alt={alt}
          label={label}
          aspect={aspect}
          priority={priority}
          sizes="(max-width: 768px) 100vw, 560px"
        />

        {showPins &&
          hotspots.map((spot, index) => {
            const isActive = spot.id === activeId;
            return (
              <button
                key={spot.id}
                type="button"
                data-swipe-ignore="true"
                aria-expanded={isActive}
                aria-label={`Detail ${index + 1}: ${spot.label}`}
                onClick={() => setActiveId(isActive ? null : spot.id)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className={cn(
                  'group absolute z-10 inline-flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-espresso',
                )}
              >
                <span
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold tabular-nums shadow-[var(--shadow-popover)] transition-[background-color,color,transform,border-color] duration-[var(--duration-hover)] ease-[var(--ease-studio)]',
                    isActive
                      ? 'scale-110 border-bronze bg-espresso text-ivory'
                      : 'border-espresso/20 bg-white/95 text-espresso group-hover:scale-105 group-hover:bg-espresso group-hover:text-ivory',
                  )}
                >
                  {index + 1}
                </span>
              </button>
            );
          })}

        {hotspots.length > 0 && (
          <button
            type="button"
            data-swipe-ignore="true"
            onClick={() => setShowPins((prev) => !prev)}
            className="absolute right-3 bottom-3 z-10 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sand bg-white/92 px-3.5 text-xs font-medium text-espresso shadow-[var(--shadow-soft)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-espresso"
          >
            {showPins ? (
              <>
                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Hide notes</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Show notes</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Active hotspot detail card rendered cleanly below frame (never clipped on narrow phones) */}
      {hotspots.length > 0 && activeHotspot && (
        <div
          role="region"
          aria-live="polite"
          aria-label={activeHotspot.label}
          className="flex items-start justify-between gap-3 rounded-[var(--radius-card)] border border-sand bg-ivory px-4 py-3.5"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-espresso">
              <span className="mr-1.5 text-bronze-deep tabular-nums">
                {hotspots.findIndex((h) => h.id === activeHotspot.id) + 1}.
              </span>
              {activeHotspot.label}
            </p>
            <p className="text-sm text-espresso-muted">{activeHotspot.text}</p>
          </div>
          <button
            type="button"
            aria-label="Close detail note"
            onClick={() => setActiveId(null)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-espresso-muted hover:bg-sand hover:text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
