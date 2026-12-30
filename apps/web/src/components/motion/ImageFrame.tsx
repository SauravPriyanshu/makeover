'use client';

import React, { useCallback, useState } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ImageFrameAspect = 'portrait' | 'editorial' | 'landscape' | 'wide' | 'square';

export interface ImageFrameProps {
  src?: string | null;
  alt: string;
  /** Short placeholder label shown inside the empty sand frame when src is missing */
  label?: string;
  aspect?: ImageFrameAspect;
  arched?: boolean;
  priority?: boolean;
  /** Subtle hover zoom on fine-pointer mouse devices (set false when parent owns hover scale) */
  hoverZoom?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
}

const aspectClasses: Record<ImageFrameAspect, string> = {
  portrait: 'aspect-[3/4]',
  editorial: 'aspect-[4/5]',
  landscape: 'aspect-[4/3]',
  wide: 'aspect-[16/9]',
  square: 'aspect-square',
};

/**
 * Shared studio image frame:
 * - Fixed aspect ratio (zero CLS), sand empty frame when no image is set.
 * - object-fit: cover, object-position: center 20% for portraits.
 * - Lazy by default (override with priority for LCP hero).
 * - Progressive soft blur-in that never leaves pre-cached / SSR images invisible
 *   or stuck blurred if the image finished loading before React hydrated.
 */
export function ImageFrame({
  src,
  alt,
  label,
  aspect = 'portrait',
  arched = false,
  priority = false,
  hoverZoom = true,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 40vw',
  className,
  imgClassName,
}: ImageFrameProps) {
  const [imageState, setImageState] = useState<'idle' | 'loading' | 'loaded'>('idle');
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isPortrait = aspect === 'portrait' || aspect === 'editorial';
  const showImage = Boolean(src) && failedSrc !== src;

  // Callback ref runs immediately when React attaches the <img> node.
  // If the browser already loaded (or failed) before hydration, update state right away.
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (!node || !src) return;
    if (node.complete) {
      if (node.naturalWidth > 0) {
        setImageState('loaded');
      } else {
        setFailedSrc(src);
      }
    } else if (!priority) {
      setImageState('loading');
    }
  }, [priority, src]);

  return (
    <div
      className={cn(
        'group/imgframe relative w-full overflow-hidden bg-sand',
        aspectClasses[aspect],
        arched ? 'frame-arch' : 'rounded-[var(--radius-card)]',
        className,
      )}
    >
      {showImage && src ? (
        <Image
          ref={imgRef}
          src={src}
          alt={alt}
          fill
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          loading={priority ? 'eager' : 'lazy'}
          sizes={sizes}
          data-image-state={priority ? 'loaded' : imageState}
          onLoad={() => setImageState('loaded')}
          onError={() => setFailedSrc(src)}
          className={cn(
            !priority && 'image-frame-img',
            'object-cover',
            hoverZoom &&
              'transition-[transform,filter] duration-700 ease-[var(--ease-silk)] [@media(hover:hover)]:group-hover/imgframe:[transform:scale(1.045)]',
            isPortrait ? 'object-[50%_20%]' : 'object-center',
            imgClassName,
          )}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-espresso"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-ivory/60">
            <ImageIcon className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="micro-label max-w-[22ch] font-medium text-bronze-deep">
            {label ?? 'Studio frame'}
          </span>
        </div>
      )}
    </div>
  );
}
