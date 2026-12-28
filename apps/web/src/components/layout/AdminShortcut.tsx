'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import { clearAdminHint, hasAdminHint } from '@/components/admin/adminAuth';

/**
 * Shows a small "Dashboard" pill on the public site ONLY for signed-in admins.
 * Checks /api/admin/me on the client ONLY if this browser has signed in before
 * (localStorage hint flag), keeping public pages static/cached and making zero
 * auth requests for ordinary visitors.
 */
export function AdminShortcut() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    function verifyIfHinted() {
      if (!hasAdminHint()) {
        setIsAdmin(false);
        return;
      }

      fetch('/api/admin/me', { credentials: 'include' })
        .then((res) => {
          if (!active) return;
          if (res.ok) {
            setIsAdmin(true);
          } else {
            clearAdminHint();
            setIsAdmin(false);
          }
        })
        .catch(() => {
          if (!active) return;
          setIsAdmin(false);
        });
    }

    verifyIfHinted();
    window.addEventListener('aanya-admin-hint-changed', verifyIfHinted);
    return () => {
      active = false;
      window.removeEventListener('aanya-admin-hint-changed', verifyIfHinted);
    };
  }, []);

  if (!isAdmin) return null;

  return (
    <Link
      href="/admin"
      data-testid="admin-dashboard-shortcut"
      className="fixed left-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 inline-flex h-11 items-center gap-2 rounded-full border border-field-border/45 bg-white/95 px-4 font-sans text-xs font-semibold text-espresso shadow-[var(--shadow-soft)] backdrop-blur-md transition-colors hover:border-espresso hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso sm:left-6 sm:bottom-6"
    >
      <LayoutDashboard className="h-4 w-4 text-bronze-deep" strokeWidth={1.6} aria-hidden="true" />
      <span>Dashboard</span>
    </Link>
  );
}
