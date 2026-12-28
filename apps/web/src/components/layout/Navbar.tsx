'use client';

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, ChevronDown, Menu } from 'lucide-react';
import type { StudioSettings } from '@makeover/shared';
import type { NavLinkItem, NavServiceItem } from '@/lib/data';
import { cn } from '@/lib/cn';
import { PhoneMenu } from './PhoneMenu';

export type NavbarHeroTone = 'espresso' | 'light';

export interface NavbarProps {
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
  /** When true, sits transparently at the top and fades in frosted ivory after 60px */
  transparentOverHero?: boolean;
  /** Controls ink color while transparent over a hero background */
  heroTone?: NavbarHeroTone;
  /** Optional override (used on /styleguide to demonstrate scrolled/transparent states) */
  forceSolid?: boolean;
  /** Renders inline instead of fixed (for /styleguide live preview) */
  preview?: boolean;
}

const SAVED_STORAGE_KEY = 'aanya_saved_looks';

function readSavedCount(): number {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function subscribeSavedCount(callback: () => void): () => void {
  function handleStorage(e: StorageEvent) {
    if (e.key === null || e.key === SAVED_STORAGE_KEY) {
      callback();
    }
  }
  window.addEventListener('storage', handleStorage);
  window.addEventListener('saved-looks-updated', callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('saved-looks-updated', callback);
  };
}

export function Navbar({
  settings,
  serviceItems,
  navLinks,
  transparentOverHero = false,
  heroTone = 'espresso',
  forceSolid = false,
  preview = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [countTick, setCountTick] = useState(0);
  // Read localStorage via useSyncExternalStore with 0 server snapshot to avoid hydration mismatches.
  const savedCount = useSyncExternalStore(subscribeSavedCount, readSavedCount, () => 0);

  // Trigger count tick strictly when saved looks actually change after mount (not on initial load).
  useEffect(() => {
    function handleSavedUpdate() {
      setCountTick((n) => n + 1);
    }
    function handleStorage(e: StorageEvent) {
      if (e.key === null || e.key === SAVED_STORAGE_KEY) {
        setCountTick((n) => n + 1);
      }
    }
    window.addEventListener('saved-looks-updated', handleSavedUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('saved-looks-updated', handleSavedUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const isSolid = forceSolid || !transparentOverHero || scrolled;
  const onLightHeroInk = !isSolid && heroTone === 'light';

  // Observe a 60px top sentinel rather than attaching a scroll listener.
  useEffect(() => {
    if (preview || !transparentOverHero) return;

    const sentinel = document.getElementById('header-scroll-sentinel');
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setScrolled(!entry.isIntersecting);
        }
      },
      { threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [preview, transparentOverHero, pathname]);

  useEffect(() => {
    if (!servicesOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setServicesOpen(false);
        servicesButtonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [servicesOpen]);

  const isServiceActive = serviceItems.some((item) => pathname.startsWith(item.href));

  return (
    <>
      <header
        data-scrolled={isSolid ? 'true' : 'false'}
        style={preview ? undefined : { viewTransitionName: 'site-header' }}
        className={cn(
          preview ? 'relative w-full' : 'fixed inset-x-0 top-0 z-40',
          // Frosted ivory layer lives on a pseudo-element and fades only its opacity over 0.3s.
          'isolate before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:border-b before:border-espresso/12 before:bg-ivory/94 before:backdrop-blur-[16px] before:transition-opacity before:duration-300 before:ease-[var(--ease-silk)]',
          isSolid ? 'before:opacity-100 text-espresso' : 'before:opacity-0',
          !isSolid && (onLightHeroInk ? 'text-ivory' : 'text-espresso'),
        )}
      >
        <div className="container-studio flex h-[72px] items-center justify-between gap-2 sm:gap-4">
          {/* Studio wordmark — balanced wrap on 375px–430px phones, single line on sm+ */}
          <Link
            href="/"
            className={cn(
              'inline-flex min-h-11 min-w-0 max-w-[15ch] items-center rounded-sm font-serif text-[1.25rem] leading-[1.08] font-medium tracking-[-0.015em] transition-colors duration-[var(--duration-hover)] sm:max-w-none sm:shrink-0 sm:text-2xl sm:leading-normal sm:tracking-tight sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4',
              onLightHeroInk
                ? 'text-ivory hover:text-bronze focus-visible:outline-ivory'
                : 'text-espresso hover:text-bronze-deep focus-visible:outline-espresso',
            )}
          >
            {settings.brand}
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            {/* Services dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                ref={servicesButtonRef}
                type="button"
                aria-expanded={servicesOpen}
                aria-controls={menuId}
                onClick={() => setServicesOpen((prev) => !prev)}
                className={cn(
                  'inline-flex min-h-11 items-center gap-1 rounded-sm font-sans text-sm font-medium transition-colors duration-[var(--duration-hover)] focus-visible:outline-2 focus-visible:outline-offset-3',
                  onLightHeroInk
                    ? 'hover:text-bronze focus-visible:outline-ivory'
                    : 'hover:text-bronze-deep focus-visible:outline-espresso',
                  isServiceActive &&
                    (onLightHeroInk
                      ? 'text-bronze underline decoration-1 underline-offset-8'
                      : 'text-bronze-deep underline decoration-1 underline-offset-8'),
                )}
              >
                <span>Services</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-[var(--duration-hover)] ease-[var(--ease-silk)]',
                    servicesOpen && 'rotate-180',
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>

              {servicesOpen && (
                <div
                  id={menuId}
                  className="absolute left-0 top-full z-50 mt-2 w-80 rounded-[var(--radius-card)] border border-sand bg-white p-2 text-espresso shadow-[var(--shadow-popover)]"
                >
                  {serviceItems.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setServicesOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'block rounded-[var(--radius-control)] px-3.5 py-3 transition-colors hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-espresso',
                          active && 'bg-ivory',
                        )}
                      >
                        <div
                          className={cn(
                            'font-sans text-sm font-semibold',
                            active ? 'text-bronze-deep' : 'text-espresso',
                          )}
                        >
                          {item.label}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-espresso-muted">
                          {item.description}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {navLinks
              .filter((link) => link.href !== '/contact')
              .map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-sm font-sans text-sm font-medium transition-colors duration-[var(--duration-hover)] focus-visible:outline-2 focus-visible:outline-offset-3',
                    onLightHeroInk
                      ? 'hover:text-bronze focus-visible:outline-ivory'
                      : 'hover:text-bronze-deep focus-visible:outline-espresso',
                    active &&
                      (onLightHeroInk
                        ? 'text-bronze underline decoration-1 underline-offset-8'
                        : 'text-bronze-deep underline decoration-1 underline-offset-8'),
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/saved"
              aria-current={pathname === '/saved' ? 'page' : undefined}
              className={cn(
                'inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 font-sans text-sm font-medium transition-colors duration-[var(--duration-hover)] focus-visible:outline-2 focus-visible:outline-offset-3',
                onLightHeroInk
                  ? 'hover:bg-ivory/15 focus-visible:outline-ivory'
                  : 'hover:bg-sand focus-visible:outline-espresso',
                pathname === '/saved' && (onLightHeroInk ? 'text-bronze' : 'text-bronze-deep'),
              )}
            >
              <Bookmark className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">Saved looks </span>
              <span
                key={`desk-${countTick}`}
                className={cn('inline-block tabular-nums', countTick > 0 && 'animate-count-tick')}
              >
                {savedCount}
              </span>
            </Link>

            <Link
              href="/contact"
              className={cn(
                'inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] px-5 font-sans text-sm font-medium transition-[background-color,color,transform] duration-[var(--duration-hover)] ease-[var(--ease-silk)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3',
                onLightHeroInk
                  ? 'bg-ivory text-espresso hover:bg-sand focus-visible:outline-ivory'
                  : 'bg-espresso text-ivory hover:bg-espresso-hover focus-visible:outline-espresso',
              )}
            >
              Book your date
            </Link>
          </div>

          {/* Mobile controls — shrink-0 guarantees menu button never clips at 375px */}
          <div className="flex shrink-0 items-center gap-0.5 lg:hidden">
            <Link
              href="/saved"
              className={cn(
                'inline-flex h-12 min-w-12 items-center justify-center gap-1 rounded-[var(--radius-control)] px-2 text-sm font-medium transition-colors',
                onLightHeroInk ? 'hover:bg-ivory/15' : 'hover:bg-sand',
              )}
            >
              <Bookmark className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">Saved looks </span>
              <span
                key={`mob-${countTick}`}
                className={cn('inline-block tabular-nums', countTick > 0 && 'animate-count-tick')}
              >
                {savedCount}
              </span>
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className={cn(
                'inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                onLightHeroInk
                  ? 'hover:bg-ivory/15 focus-visible:outline-ivory'
                  : 'hover:bg-sand focus-visible:outline-espresso',
              )}
            >
              <Menu className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <PhoneMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        returnFocusRef={menuButtonRef}
        settings={settings}
        serviceItems={serviceItems}
        navLinks={navLinks}
        savedCount={savedCount}
      />
    </>
  );
}
