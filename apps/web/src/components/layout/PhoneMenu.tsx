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
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
  savedCount: number;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SILK = [0.22, 1, 0.36, 1] as const;

const emptySubscribe = () => () => {};

function getRiseVariants(delayIndex: number) {
  return {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, delay: delayIndex * 0.05, ease: SILK },
    },
    exit: {
      opacity: 0,
      y: 8,
      transition: { duration: 0.14, ease: SILK },
    },
  };
}

export function PhoneMenu({
  open,
  onClose,
  returnFocusRef,
  settings,
  serviceItems,
  navLinks,
  savedCount,
}: PhoneMenuProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const servicesListId = useId();
  const headingId = useId();
  const { pause, resume } = useLenisControl();

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const prevFocus = returnFocusRef?.current ?? (document.activeElement as HTMLElement | null);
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
  }, [open, onClose, pause, resume, returnFocusRef]);

  if (!mounted) return null;

  let stagger = 0;
  const servicesHeadingIdx = stagger++;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: SILK } }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: SILK } }}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex flex-col bg-ivory text-espresso lg:hidden"
        >
          {/* Header */}
          <div className="flex h-[72px] shrink-0 items-center justify-between gap-2 border-b border-sand px-4 sm:px-6">
            <Link
              id={headingId}
              href="/"
              onClick={onClose}
              className="inline-flex min-h-12 min-w-0 max-w-[15ch] items-center rounded-sm font-serif text-[1.25rem] leading-[1.08] font-medium tracking-[-0.015em] text-espresso sm:max-w-none sm:text-2xl sm:leading-normal sm:tracking-tight focus-visible:outline-2 focus-visible:outline-espresso"
            >
              {settings.brand}
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-espresso transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-espresso"
            >
              <X className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Navigation links — staggered 16px rise & fade, 50ms apart */}
          <nav
            aria-label="Mobile navigation"
            data-lenis-prevent
            className="flex-1 overflow-y-auto px-4 py-6 sm:px-6"
          >
            <div className="border-b border-sand pb-4">
              <motion.button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls={servicesListId}
                variants={getRiseVariants(servicesHeadingIdx)}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={() => setServicesOpen((prev) => !prev)}
                className="flex min-h-12 w-full items-center justify-between rounded-sm font-serif text-2xl text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
              >
                <span>Services</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-espresso-muted transition-transform duration-[var(--duration-hover)] ease-[var(--ease-silk)]',
                    servicesOpen && 'rotate-180',
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </motion.button>

              {servicesOpen && (
                <ul id={servicesListId} className="mt-2 space-y-1 pl-1">
                  {serviceItems.map((item) => {
                    const active = pathname === item.href;
                    const idx = stagger++;
                    return (
                      <motion.li
                        key={item.href}
                        variants={getRiseVariants(idx)}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                      >
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-12 flex-col justify-center rounded-[var(--radius-control)] px-3 py-2 transition-colors hover:bg-sand',
                            active && 'bg-sand text-bronze-deep',
                          )}
                        >
                          <span className="font-sans text-base font-medium">{item.label}</span>
                          <span className="text-sm text-espresso-muted">{item.description}</span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>

            <ul className="divide-y divide-sand py-2">
              {navLinks
                .filter((link) => link.href !== '/contact')
                .map((link) => {
                const active = pathname === link.href;
                const idx = stagger++;
                return (
                  <motion.li
                    key={link.href}
                    variants={getRiseVariants(idx)}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-12 items-center font-serif text-2xl transition-colors hover:text-bronze-deep',
                        active ? 'text-bronze-deep' : 'text-espresso',
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                );
              })}
              <motion.li
                variants={getRiseVariants(stagger++)}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Link
                  href="/saved"
                  onClick={onClose}
                  aria-current={pathname === '/saved' ? 'page' : undefined}
                  className={cn(
                    'flex min-h-12 items-center justify-between font-serif text-2xl transition-colors hover:text-bronze-deep',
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
              </motion.li>
            </ul>
          </nav>

          {/* Bottom actions */}
          <div className="shrink-0 space-y-3 border-t border-sand bg-white px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
            <Link
              href="/contact"
              onClick={onClose}
              className="flex min-h-12 w-full items-center justify-center rounded-[var(--radius-control)] bg-espresso font-sans text-base font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
            >
              Book your date
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-espresso-muted">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex min-h-12 items-center gap-2 hover:text-espresso"
              >
                <Phone className="h-4 w-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                {settings.phone}
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 hover:text-espresso"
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
