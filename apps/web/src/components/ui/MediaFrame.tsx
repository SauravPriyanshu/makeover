import React from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type MediaAspect = 'portrait' | 'editorial' | 'landscape' | 'wide' | 'square';

export interface MediaFrameProps {
  src?: string | null;
  alt: string;
  /** Short placeholder label shown inside the empty champagne frame when src is missing */
  label?: string;
  aspect?: MediaAspect;
  arched?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
}

const aspectClasses: Record<MediaAspect, string> = {
  portrait: 'aspect-[3/4]',
  editorial: 'aspect-[4/5]',
  landscape: 'aspect-[4/3]',
  wide: 'aspect-[16/9]',
  square: 'aspect-square',
};

export function MediaFrame({
  src,
  alt,
  label,
  aspect = 'portrait',
  arched = false,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 40vw',
  className,
  imgClassName,
}: MediaFrameProps) {
  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-champagne',
        aspectClasses[aspect],
        arched ? 'frame-arch' : 'rounded-[var(--radius-card)]',
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn('object-cover object-center', imgClassName)}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-espresso"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/20 bg-ivory/45">
            <ImageIcon className="h-4 w-4 text-espresso/80" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="max-w-[22ch] font-sans text-xs font-medium tracking-[0.04em] uppercase text-espresso/90">
            {label ?? 'Studio frame'}
          </span>
        </div>
      )}
    </div>
  );
}
