'use client';

import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-espresso text-ivory hover:bg-espresso-hover active:scale-[0.98] disabled:bg-espresso/45 disabled:text-ivory/90',
  secondary:
    'bg-bronze-deep text-white hover:bg-bronze-deep-hover active:scale-[0.98] disabled:bg-bronze-deep/45 disabled:text-white/90',
  outline:
    'border border-espresso bg-transparent text-espresso hover:bg-espresso hover:text-ivory active:scale-[0.98] disabled:border-field-border/45 disabled:text-espresso/45 disabled:hover:bg-transparent',
  ghost:
    'bg-transparent text-espresso hover:bg-sand/80 active:scale-[0.98] disabled:text-espresso/45 disabled:hover:bg-transparent',
  destructive:
    'bg-error text-white hover:brightness-90 active:scale-[0.98] disabled:bg-error/45 disabled:text-white/90',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'h-12 px-6 text-sm font-medium tracking-[0.01em]',
  lg: 'h-[52px] px-7 text-base font-medium tracking-[0.01em]',
  icon: 'h-12 w-12 p-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-[var(--radius-control)] font-sans transition-[background-color,color,border-color,transform,filter] duration-[var(--duration-hover)] ease-[var(--ease-studio)] active:duration-[var(--duration-press)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso disabled:cursor-not-allowed disabled:active:scale-100',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        leftIcon && (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      {children}
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
});
