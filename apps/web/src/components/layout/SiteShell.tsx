'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import type { StudioSettings } from '@makeover/shared';
import type { NavLinkItem, NavServiceItem } from '@/lib/data';
import { cn } from '@/lib/cn';
import { Navbar } from './Navbar';

export interface SiteShellProps {
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
  children: React.ReactNode;
}

/**
 * Route-aware shell so the navbar stays transparent over the home hero
 * and fades in its frosted layer after scrolling past the 60px sentinel
 * (always frosted on subpages).
 */
export function SiteShell({ settings, serviceItems, navLinks, children }: SiteShellProps) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <div className="relative flex flex-1 flex-col">
      {/* 60px sentinel observed by Navbar via IntersectionObserver (zero scroll listeners) */}
      <div
        id="header-scroll-sentinel"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[60px] w-px"
      />
      <Navbar
        settings={settings}
        serviceItems={serviceItems}
        navLinks={navLinks}
        transparentOverHero={isHome}
        heroTone="espresso"
      />
      <main id="main-content" className={cn('flex-1 pb-24 sm:pb-0', !isHome && 'pt-[72px]')}>
        {children}
      </main>
    </div>
  );
}
