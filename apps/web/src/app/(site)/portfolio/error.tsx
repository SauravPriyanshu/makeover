'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';

export default function PortfolioError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="section-studio">
      <div className="container-studio">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-error" strokeWidth={1.5} />}
          title="Could not load portfolio looks."
          description="Something interrupted loading this collection. Please try again."
          action={
            <Button variant="primary" onClick={reset}>
              Try again
            </Button>
          }
        />
      </div>
    </section>
  );
}
