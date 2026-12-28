'use client';

import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  className?: string;
}

export function Accordion({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  className,
}: AccordionProps) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  function toggleItem(id: string) {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) {
        return prev.filter((item) => item !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  }

  return (
    <div className={cn('divide-y divide-sand border-y border-sand', className)}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const buttonId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id}>
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
              className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left font-sans text-base font-medium text-espresso transition-colors duration-[var(--duration-hover)] ease-[var(--ease-studio)] hover:text-bronze-deep focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-espresso"
            >
              <span>{item.title}</span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-field-border/45 text-espresso">
                {isOpen ? (
                  <Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ opacity: 0, y: -6, clipPath: 'inset(0% 0% 100% 0%)' }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    clipPath: 'inset(0% 0% 0% 0%)',
                    transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0,
                    y: -4,
                    clipPath: 'inset(0% 0% 100% 0%)',
                    transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
                  }}
                  className="overflow-hidden"
                >
                  <div className="max-w-[58ch] pb-5 pr-8 text-base text-espresso-muted">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
