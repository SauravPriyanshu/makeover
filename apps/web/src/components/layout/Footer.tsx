import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, Phone } from 'lucide-react';
import type { StudioSettings } from '@makeover/shared';
import type { NavLinkItem, NavServiceItem } from '@/lib/data';

export interface FooterProps {
  settings: StudioSettings;
  serviceItems: readonly NavServiceItem[];
  navLinks: readonly NavLinkItem[];
}

export function Footer({ settings, serviceItems, navLinks }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-espresso text-ivory">
      <div className="container-studio py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="space-y-4 lg:col-span-5">
            <p className="font-serif text-[2rem] leading-tight text-ivory">{settings.brand}</p>
            <p className="max-w-[40ch] text-base text-ivory/85">{settings.tagline}</p>
            <div className="h-px w-16 bg-bronze" aria-hidden="true" />
            {settings.isPlaceholder && (
              <p className="text-sm text-bronze">
                Placeholder studio details active for development preview.
              </p>
            )}
          </div>

          {/* Services column */}
          <div className="space-y-4 lg:col-span-2">
            <p className="text-sm font-semibold tracking-[0.06em] uppercase text-bronze">Services</p>
            <ul className="space-y-2.5">
              {serviceItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm text-ivory/90 transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio links */}
          <div className="space-y-4 lg:col-span-2">
            <p className="text-sm font-semibold tracking-[0.06em] uppercase text-bronze">Studio</p>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm text-ivory/90 transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/saved"
                  className="inline-flex min-h-11 items-center text-sm text-ivory/90 transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
                >
                  Saved looks
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div className="space-y-4 lg:col-span-3">
            <p className="text-sm font-semibold tracking-[0.06em] uppercase text-bronze">Connect</p>
            <ul className="space-y-3 text-sm text-ivory/90">
              <li>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
                >
                  <Phone className="h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-bronze"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>{settings.instagramHandle}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {settings.city} — {settings.areas.join(', ')}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                <span>{settings.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-bronze/25 pt-6 text-sm text-ivory/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.brand}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
            >
              Privacy policy
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center transition-colors hover:text-bronze focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-bronze rounded-sm"
            >
              Enquire
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
