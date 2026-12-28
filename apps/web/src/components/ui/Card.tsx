import React from 'react';
import { cn } from '@/lib/cn';

export type CardTone = 'white' | 'ivory' | 'nude' | 'outlined';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section';
  tone?: CardTone;
  padding?: CardPadding;
  elevated?: boolean;
  interactive?: boolean;
}

const toneClasses: Record<CardTone, string> = {
  white: 'bg-white border border-nude/90',
  ivory: 'bg-ivory border border-nude',
  nude: 'bg-nude border border-transparent',
  outlined: 'bg-transparent border border-field-border/45',
};

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 md:p-8',
};

export function Card({
  as: Tag = 'div',
  tone = 'white',
  padding = 'md',
  elevated = false,
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-[var(--radius-card)] transition-[border-color,box-shadow,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)]',
        toneClasses[tone],
        paddingClasses[padding],
        elevated && 'shadow-[var(--shadow-soft)]',
        interactive && 'hover:border-field-border hover:shadow-[var(--shadow-soft)]',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
