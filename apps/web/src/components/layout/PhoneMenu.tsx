'use client';

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, ChevronDown, Phone, X } from 'lucide-react';
import type { StudioSettings } from '@makeover/shared';
import type { NavLinkItem, NavServiceItem } from '@/lib/data';
import { cn } from '@/lib/cn';
import { useLenisControl } from '@/components/motion/SmoothScrollProvider';

export interface PhoneMenuProps {
  open: boolean;
  onClose: () => void;
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
  savedCount: number;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const emptySubscribe = () => () => {};

export function PhoneMenu({
  open,
  onClose,
  settings,
  serviceItems,
  navLinks,
  savedCount,
}: PhoneMenuProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [servicesOpen, setServicesOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const servicesListId = useId();
  const headingId = useId();
  const { pause, resume } = useLenisControl();

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    pause();

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      resume();
      prevFocus?.focus();
    };
  }, [open, onClose, pause, resume]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex flex-col bg-ivory text-espresso lg:hidden"
        >
          {/* Header */}
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-sand px-4 sm:px-6">
            <Link
              id={headingId}
              href="/"
              onClick={onClose}
              className="font-serif text-2xl font-medium tracking-tight text-espresso focus-visible:outline-2 focus-visible:outline-espresso rounded-sm"
            >
              {settings.brand}
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-espresso transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso"
            >
              <X className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Navigation links */}
          <nav
            aria-label="Mobile navigation"
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
          >
            <div className="border-b border-sand pb-4">
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls={servicesListId}
                onClick={() => setServicesOpen((prev) => !prev)}
                className="flex min-h-12 w-full items-center justify-between font-serif text-2xl text-espresso focus-visible:outline-2 focus-visible:outline-espresso rounded-sm"
              >
                <span>Services</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-espresso-muted transition-transform duration-[var(--duration-hover)] ease-[var(--ease-studio)]',
                    servicesOpen && 'rotate-180',
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>

              {servicesOpen && (
                <ul id={servicesListId} className="mt-2 space-y-1 pl-1">
                  {serviceItems.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-11 flex-col justify-center rounded-[var(--radius-control)] px-3 py-2 transition-colors hover:bg-sand',
                            active && 'bg-sand text-bronze-deep',
                          )}
                        >
                          <span className="font-sans text-base font-medium">{item.label}</span>
                          <span className="text-sm text-espresso-muted">{item.description}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <ul className="divide-y divide-sand py-2">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-14 items-center font-serif text-2xl transition-colors hover:text-bronze-deep',
                        active ? 'text-bronze-deep' : 'text-espresso',
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/saved"
                  onClick={onClose}
                  aria-current={pathname === '/saved' ? 'page' : undefined}
                  className={cn(
                    'flex min-h-14 items-center justify-between font-serif text-2xl transition-colors hover:text-bronze-deep',
                    pathname === '/saved' ? 'text-bronze-deep' : 'text-espresso',
                  )}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Bookmark className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    Saved looks
                  </span>
                  <span className="rounded-full bg-sand px-3 py-1 font-sans text-sm font-medium tabular-nums text-espresso">
                    {savedCount}
                  </span>
                </Link>
              </li>
            </ul>
          </nav>

          {/* Bottom actions */}
          <div className="shrink-0 space-y-4 border-t border-sand bg-white px-4 py-5 sm:px-6">
            <Link
              href="/contact"
              onClick={onClose}
              className="flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] bg-espresso font-sans text-base font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              Book your date
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-espresso-muted">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex min-h-11 items-center gap-2 hover:text-espresso"
              >
                <Phone className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                {settings.phone}
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 hover:text-espresso"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 text-bronze"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                {settings.instagramHandle}
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
