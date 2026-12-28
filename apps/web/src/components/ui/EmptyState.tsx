import React from 'react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-field-border/45 bg-white/75 px-6 py-12 text-center sm:px-10 sm:py-16',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full border border-nude bg-ivory text-dusty-rose"
        >
          {icon}
        </span>
      )}
      <h3 className="font-serif text-2xl text-espresso">{title}</h3>
      <p className="mt-2 max-w-[46ch] text-base text-espresso-muted">{description}</p>
      {(action || secondaryAction) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
