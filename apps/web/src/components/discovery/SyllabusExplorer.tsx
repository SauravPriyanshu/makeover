'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { AcademySyllabusModule } from '@makeover/shared';
import { Card } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface SyllabusExplorerProps {
  modules: AcademySyllabusModule[];
}

export function SyllabusExplorer({ modules }: SyllabusExplorerProps) {
  const [activeId, setActiveId] = useState(modules[0]?.id ?? '');
  const active = modules.find((m) => m.id === activeId) ?? modules[0];
  if (!active) return null;

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Course syllabus modules"
        className="flex flex-wrap gap-2"
      >
        {modules.map((mod, idx) => {
          const selected = mod.id === active.id;
          return (
            <button
              key={mod.id}
              type="button"
              role="tab"
              id={`syllabus-tab-${mod.id}`}
              aria-selected={selected}
              aria-controls={`syllabus-panel-${mod.id}`}
              onClick={() => setActiveId(mod.id)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full border px-5 font-sans text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                selected
                  ? 'border-espresso bg-espresso text-ivory'
                  : 'border-field-border/65 bg-white text-espresso hover:border-espresso',
              )}
            >
              <span
                className={cn(
                  'tabular-nums text-xs',
                  selected ? 'text-bronze' : 'text-bronze-deep',
                )}
              >
                0{idx + 1}
              </span>
              <span>{mod.title}</span>
            </button>
          );
        })}
      </div>

      <Card
        tone="white"
        padding="lg"
        role="tabpanel"
        id={`syllabus-panel-${active.id}`}
        aria-labelledby={`syllabus-tab-${active.id}`}
        className="grid gap-8 md:grid-cols-12"
      >
        <div className="space-y-3 md:col-span-5">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-bronze-deep">
            Module focus
          </p>
          <h3 className="font-serif text-[2rem] leading-tight text-espresso">{active.title}</h3>
          <p className="text-base text-espresso-muted">{active.summary}</p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 md:col-span-7">
          {active.topics.map((topic) => (
            <li
              key={topic}
              className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-sand bg-ivory/70 p-4 text-sm text-espresso"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze-deep" strokeWidth={1.75} aria-hidden="true" />
              <span>{topic}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
