'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, CircleDashed, Minus } from 'lucide-react';
import type { BridalPackage, LookItem, PackageFeatureValue } from '@makeover/shared';
import { Card, Chip } from '@/components/ui';
import { LookCard } from '@/components/portfolio';
import { cn } from '@/lib/cn';

export interface BridalShowcaseProps {
  occasions: string[];
  packages: BridalPackage[];
  looks: LookItem[];
}

function FeatureStatus({ value }: { value: PackageFeatureValue }) {
  if (value === 'yes') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
        <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span>Included</span>
      </span>
    );
  }
  if (value === 'optional') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-bronze-deep">
        <CircleDashed className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>Optional</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-espresso-muted">
      <Minus className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </span>
  );
}

export function BridalShowcase({ occasions, packages, looks }: BridalShowcaseProps) {
  const [selectedOccasion, setSelectedOccasion] = useState('All');

  const filteredLooks = useMemo(() => {
    if (selectedOccasion === 'All') return looks;
    return looks.filter((look) =>
      look.occasions.some((o) => o.toLowerCase() === selectedOccasion.toLowerCase()),
    );
  }, [looks, selectedOccasion]);

  const featureLabels = packages[0]?.features.map((f) => f.label) ?? [];

  return (
    <div className="space-y-20 md:space-y-28">
      {/* Occasion chips + Bridal looks */}
      <section id="occasions" aria-labelledby="bridal-looks-heading" className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
              Every ceremony
            </p>
            <h2 id="bridal-looks-heading">Bridal looks by occasion</h2>
          </div>
          <Link
            href="/portfolio?category=bridal"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-espresso underline decoration-field-border underline-offset-4 hover:text-bronze-deep"
          >
            <span>Open full portfolio</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div
          role="group"
          aria-label="Filter bridal looks by occasion"
          className="flex flex-wrap gap-2"
        >
          {occasions.map((occasion) => (
            <Chip
              key={occasion}
              selected={selectedOccasion === occasion}
              onClick={() => setSelectedOccasion(occasion)}
            >
              {occasion}
            </Chip>
          ))}
        </div>

        {filteredLooks.length === 0 ? (
          <Card tone="ivory" padding="lg" className="space-y-3 text-center">
            <p className="font-serif text-2xl text-espresso">
              No {selectedOccasion.toLowerCase()} looks in this sample yet.
            </p>
            <p className="mx-auto max-w-[44ch] text-sm text-espresso-muted">
              Browse all bridal looks or enquire directly to request references tailored to your
              event.
            </p>
            <button
              type="button"
              onClick={() => setSelectedOccasion('All')}
              className="inline-flex h-11 items-center rounded-[var(--radius-control)] border border-espresso px-5 text-sm font-medium text-espresso hover:bg-espresso hover:text-ivory"
            >
              Show all bridal looks
            </button>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLooks.slice(0, 6).map((look) => (
              <LookCard key={look.id} look={look} />
            ))}
          </div>
        )}
      </section>

      {/* Package comparison (Classic, Signature, Premium) */}
      <section id="packages" aria-labelledby="bridal-packages-heading" className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
            Packages
          </p>
          <h2 id="bridal-packages-heading">Compare bridal packages</h2>
          <p className="text-base text-espresso-muted">
            Select a tier to prefill your enquiry. Sample starting fees below are placeholders for
            preview only.
          </p>
        </div>

        {/* Cards on mobile/tablet, full comparison table on desktop */}
        <div className="grid gap-6 lg:grid-cols-3">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              tone={pkg.featured ? 'ivory' : 'white'}
              padding="lg"
              elevated={pkg.featured}
              className={cn(
                'flex flex-col justify-between gap-6',
                pkg.featured && 'border-espresso/45',
              )}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-serif text-[2rem] leading-tight text-espresso">
                      {pkg.name}
                    </h3>
                    {pkg.featured && (
                      <p className="text-xs font-semibold tracking-[0.08em] uppercase text-bronze-deep">
                        Most requested
                      </p>
                    )}
                  </div>
                  {typeof pkg.priceFrom === 'number' && (
                    <div className="text-right">
                      <p className="text-xs text-espresso-muted">Sample from</p>
                      <p className="font-serif text-2xl text-espresso tabular-nums">
                        ₹ {pkg.priceFrom.toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </div>

                <p className="text-sm text-espresso-muted">{pkg.tagline}</p>

                <ul className="space-y-2.5 border-t border-sand pt-4 text-sm">
                  {pkg.features.map((feat) => (
                    <li key={feat.label} className="flex items-center justify-between gap-3">
                      <span
                        className={
                          feat.value === 'no' ? 'text-espresso-muted' : 'text-espresso'
                        }
                      >
                        {feat.label}
                      </span>
                      <FeatureStatus value={feat.value} />
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/contact?type=bridal&occasion=Bridal&package=${encodeURIComponent(pkg.name)}`}
                className={cn(
                  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] px-6 font-sans text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso',
                  pkg.featured
                    ? 'bg-espresso text-ivory hover:bg-espresso-hover'
                    : 'border border-espresso bg-transparent text-espresso hover:bg-espresso hover:text-ivory',
                )}
              >
                <span>Choose {pkg.name}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </Card>
          ))}
        </div>

        {/* Side-by-side matrix table on wide screens */}
        <div className="hidden overflow-x-auto rounded-[var(--radius-card)] border border-sand bg-white xl:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sand bg-ivory/65">
                <th scope="col" className="px-6 py-4 font-semibold text-espresso">
                  What is included
                </th>
                {packages.map((pkg) => (
                  <th key={pkg.id} scope="col" className="px-6 py-4 font-serif text-2xl text-espresso">
                    {pkg.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {featureLabels.map((label, rowIndex) => (
                <tr key={label} className="hover:bg-ivory/40">
                  <th scope="row" className="px-6 py-3.5 font-normal text-espresso">
                    {label}
                  </th>
                  {packages.map((pkg) => (
                    <td key={pkg.id} className="px-6 py-3.5">
                      <FeatureStatus value={pkg.features[rowIndex]?.value ?? 'no'} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
