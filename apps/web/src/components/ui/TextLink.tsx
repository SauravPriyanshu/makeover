import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';

export type TextLinkVariant = 'default' | 'rose' | 'muted' | 'onDark';

export interface TextLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>,
    LinkProps {
  variant?: TextLinkVariant;
  external?: boolean;
  underline?: 'always' | 'hover';
  children: React.ReactNode;
}

const variantClasses: Record<TextLinkVariant, string> = {
  default: 'text-espresso hover:text-bronze-deep decoration-field-border hover:decoration-bronze-deep',
  rose: 'text-bronze-deep hover:text-espresso decoration-bronze-deep/55 hover:decoration-espresso',
  muted: 'text-espresso-muted hover:text-espresso decoration-field-border/70 hover:decoration-espresso',
  onDark: 'text-bronze hover:text-ivory decoration-bronze/60 hover:decoration-ivory',
};

export function TextLink({
  href,
  variant = 'default',
  external = false,
  underline = 'always',
  className,
  children,
  ...rest
}: TextLinkProps) {
  const classes = cn(
    'inline-flex min-h-6 items-center gap-1 font-sans text-sm font-medium underline-offset-4 transition-colors duration-[var(--duration-hover)] ease-[var(--ease-studio)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso rounded-sm',
    underline === 'always' ? 'underline decoration-1' : 'no-underline hover:underline hover:decoration-1',
    variantClasses[variant],
    className,
  );

  if (external && typeof href === 'string') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...rest}
      >
        <span>{children}</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
