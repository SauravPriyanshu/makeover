'use client';

import React, { forwardRef } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number;
  interactive?: boolean;
  tone?: 'default' | 'subtle' | 'onDark';
  /** Enables a shared sliding active pill inside a Framer Motion LayoutGroup */
  layoutId?: string;
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  {
    selected = false,
    count,
    interactive = true,
    tone = 'default',
    layoutId,
    disabled = false,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const shared = cn(
    'relative isolate inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border font-sans text-sm font-medium transition-[color,border-color,background-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-silk)] active:duration-[var(--duration-press)]',
    interactive ? 'min-h-11 px-4' : 'min-h-8 px-3 py-1 text-xs',
    tone === 'onDark'
      ? selected
        ? layoutId
          ? 'border-bronze text-espresso'
          : 'border-bronze bg-bronze text-espresso'
        : 'border-bronze/55 bg-transparent text-ivory hover:border-bronze'
      : selected
        ? layoutId
          ? 'border-espresso text-ivory'
          : 'border-espresso bg-espresso text-ivory'
        : tone === 'subtle'
          ? 'border-sand bg-sand text-espresso hover:border-field-border'
          : 'border-field-border/65 bg-white text-espresso hover:border-espresso hover:bg-sand/50',
    disabled && 'cursor-not-allowed opacity-50 hover:border-field-border/65 hover:bg-white',
    className,
  );

  const slidingPill =
    selected && layoutId ? (
      <motion.span
        layoutId={layoutId}
        aria-hidden="true"
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 rounded-full',
          tone === 'onDark' ? 'bg-bronze' : 'bg-espresso',
        )}
      />
    ) : null;

  const countBadge =
    typeof count === 'number' ? (
      <span
        className={cn(
          'tabular-nums text-xs',
          selected
            ? tone === 'onDark'
              ? 'text-espresso/85'
              : 'text-ivory/85'
            : tone === 'onDark'
              ? 'text-bronze'
              : 'text-espresso-muted',
        )}
      >
        {count}
      </span>
    ) : null;

  if (!interactive) {
    return (
      <span className={shared}>
        <span>{children}</span>
        {countBadge}
      </span>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(shared, 'active:scale-[0.98] disabled:active:scale-100')}
      {...rest}
    >
      {slidingPill}
      <span>{children}</span>
      {countBadge}
    </button>
  );
});
