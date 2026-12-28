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
  default: 'text-espresso hover:text-bronze-deep after:bg-bronze-deep',
  rose: 'text-bronze-deep hover:text-espresso after:bg-espresso',
  muted: 'text-espresso-muted hover:text-espresso after:bg-espresso',
  onDark: 'text-bronze hover:text-ivory after:bg-ivory',
};

/**
 * Editorial text link whose underline draws smoothly from the left on hover/focus.
 */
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
    'relative inline-flex min-h-6 items-center gap-1 rounded-sm font-sans text-sm font-medium transition-colors duration-[var(--duration-hover)] ease-[var(--ease-silk)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
    // Animated hairline underline drawing left-to-right
    'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:transition-transform after:duration-[var(--duration-hover)] after:ease-[var(--ease-silk)]',
    underline === 'always'
      ? 'after:scale-x-100'
      : 'after:scale-x-0 hover:after:scale-x-100 focus-visible:after:scale-x-100',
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
