'use client';

import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { useToast } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface ShareButtonProps {
  title: string;
  text?: string;
  /** Relative path (e.g. /portfolio/soft-rose-kanjeevaram-bride) or full URL */
  path: string;
  label?: string;
  className?: string;
}

export function ShareButton({
  title,
  text,
  path,
  label = 'Share',
  className,
}: ShareButtonProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = path.startsWith('http') ? path : `${window.location.origin}${path}`;

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, text, url });
        return;
      }
    } catch (err) {
      // User dismissed native share sheet — stay quiet.
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast({
        title: 'Link copied',
        description: 'Ready to paste and share anywhere.',
        tone: 'success',
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({
        title: 'Copy link manually',
        description: url,
        tone: 'info',
        durationMs: 7000,
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-field-border/75 bg-white px-5 font-sans text-sm font-medium text-espresso transition-[background-color,border-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:border-espresso hover:bg-ivory active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
        className,
      )}
    >
      {copied ? (
        <Check className="h-4 w-4 shrink-0 text-success" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Share2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      )}
      <span>{copied ? 'Link copied' : label}</span>
    </button>
  );
}
