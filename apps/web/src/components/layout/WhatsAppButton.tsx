'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

function formatWhatsAppUrl(whatsappDigits: string, message: string): string {
  const cleanDigits = whatsappDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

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
  const pathname = usePathname();
  const isFloatingHome = placement === 'floating' && pathname === '/';
  const [heroCtaVisible, setHeroCtaVisible] = useState(isFloatingHome);

  // On the home page, show the floating WhatsApp button only after the hero buttons leave view.
  useEffect(() => {
    if (placement !== 'floating') return;
    if (pathname !== '/') {
      return;
    }

    const heroCta = document.querySelector<HTMLElement>('[data-hero-cta="true"]');
    if (!heroCta) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setHeroCtaVisible(entry.isIntersecting);
        }
      },
      { threshold: 0 },
    );

    observer.observe(heroCta);
    return () => observer.disconnect();
  }, [pathname, placement]);

  const hidden = isFloatingHome && heroCtaVisible;
  const href = formatWhatsAppUrl(whatsapp, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens WhatsApp in a new tab)`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        'inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-bronze/40 bg-espresso font-sans text-sm font-medium text-ivory shadow-[var(--shadow-popover)] transition-[background-color,opacity,transform] duration-300 ease-[var(--ease-silk)] hover:bg-espresso-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
        placement === 'floating'
          ? 'fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 w-12 px-0 sm:right-6 sm:bottom-6 sm:w-auto sm:px-5'
          : 'px-5',
        hidden ? 'pointer-events-none translate-y-2 opacity-0' : 'translate-y-0 opacity-100',
        className,
      )}
    >
      <MessageCircle className="h-5 w-5 shrink-0 text-bronze" strokeWidth={1.6} aria-hidden="true" />
      <span className={cn(placement === 'floating' && 'sr-only sm:not-sr-only')}>{label}</span>
    </a>
  );
}
