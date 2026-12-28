import React from 'react';
import { cn } from '@/lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'line' | 'heading' | 'block' | 'pill' | 'circle';
}

const variantClasses = {
  line: 'h-4 w-full rounded-md',
  heading: 'h-8 w-2/3 rounded-md',
  block: 'aspect-[3/4] w-full rounded-[var(--radius-card)]',
  pill: 'h-11 w-28 rounded-full',
  circle: 'h-12 w-12 rounded-full',
};

export function Skeleton({ variant = 'line', className, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-studio-pulse bg-nude', variantClasses[variant], className)}
      {...rest}
    />
  );
}
