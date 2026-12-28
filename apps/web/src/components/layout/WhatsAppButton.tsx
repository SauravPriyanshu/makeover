import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@makeover/shared';
import { cn } from '@/lib/cn';

export interface WhatsAppButtonProps {
  whatsapp: string;
  label?: string;
  message?: string;
  /** 'floating' stays tucked in the bottom-right corner with safe-area offset; 'inline' renders in flow */
  placement?: 'floating' | 'inline';
  className?: string;
}

export function WhatsAppButton({
  whatsapp,
  label = 'Chat on WhatsApp',
  message = 'Hello Amrita Gupta Makeover Studio, I would like to enquire about availability.',
  placement = 'floating',
  className,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(whatsapp, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens WhatsApp in a new tab)`}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-bronze/40 bg-espresso px-5 font-sans text-sm font-medium text-ivory shadow-[var(--shadow-popover)] transition-[background-color,transform] duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:bg-espresso-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
        placement === 'floating' &&
          'fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 sm:right-6 sm:bottom-6',
        className,
      )}
    >
      <MessageCircle className="h-5 w-5 shrink-0 text-bronze" strokeWidth={1.6} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
