'use client';

import React, { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { toggleSavedLook, useSavedLookIds } from '@/lib/saved';
import { useToast } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface SaveLookButtonProps {
  lookId: string;
  lookTitle: string;
  /** 'icon' sits cleanly on card corners; 'button' shows label + state */
  variant?: 'icon' | 'button';
  className?: string;
}

export function SaveLookButton({
  lookId,
  lookTitle,
  variant = 'button',
  className,
}: SaveLookButtonProps) {
  const savedIds = useSavedLookIds();
  const { showToast } = useToast();
  const isSaved = savedIds.includes(lookId);
  const [popKey, setPopKey] = useState(0);

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const { saved, ok } = toggleSavedLook(lookId);
    if (!ok) {
      showToast({
        title: 'Could not save look',
        description: 'Browser storage may be unavailable or full.',
        tone: 'error',
      });
      return;
    }
    setPopKey((k) => k + 1);
    showToast({
      title: saved ? 'Saved to inspiration board' : 'Removed from saved looks',
      description: lookTitle,
      tone: saved ? 'success' : 'info',
    });
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${lookTitle} from saved looks` : `Save ${lookTitle}`}
        className={cn(
          'inline-flex h-11 w-11 items-center justify-center rounded-full border transition-[background-color,color,border-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
          isSaved
            ? 'border-espresso bg-espresso text-ivory'
            : 'border-white/75 bg-white/92 text-espresso hover:border-espresso hover:bg-white',
          className,
        )}
      >
        <Bookmark
          key={popKey}
          className={cn('h-4 w-4', popKey > 0 && 'animate-save-pop')}
          strokeWidth={1.6}
          fill={isSaved ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSaved}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border px-5 font-sans text-sm font-medium transition-[background-color,color,border-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
        isSaved
          ? 'border-espresso bg-espresso text-ivory hover:bg-espresso-hover'
          : 'border-espresso bg-transparent text-espresso hover:bg-sand/60',
        className,
      )}
    >
      <Bookmark
        key={popKey}
        className={cn('h-4 w-4 shrink-0', popKey > 0 && 'animate-save-pop')}
        strokeWidth={1.6}
        fill={isSaved ? 'currentColor' : 'none'}
        aria-hidden="true"
      />
      <span>{isSaved ? 'Saved' : 'Save look'}</span>
    </button>
  );
}
