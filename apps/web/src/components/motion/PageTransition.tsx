import React, { ViewTransition } from 'react';

export interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Per-page React 19 <ViewTransition> wrapper (mounted inside each page.tsx, never layout).
 * - default="none" ensures filters, dialogs, and lightbox never trigger page animations.
 * - Old page fades out in 0.15s; new page rises 10px and fades in over 0.4s.
 * - Header stays still via its own `view-transition-name: site-header`.
 */
export function PageTransition({ children }: PageTransitionProps) {
  return (
    <ViewTransition default="none" enter="page-vt-enter" exit="page-vt-exit">
      {children}
    </ViewTransition>
  );
}
