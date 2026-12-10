'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import SchemaScript from './SchemaScript';
import KineticButton from '@/components/motion/KineticButton';
import { buildFaqPageSchema, buildGraph } from '@/lib/schema';

export default function FaqSection({
  items = [],
  heading = 'Frequently asked questions',
  className = '',
  layout = 'list',
}) {
  const [openIndex, setOpenIndex] = useState(null);
  const faqNode = buildFaqPageSchema(items);
  if (!faqNode) return null;

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  const accordionCards = (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;

        return (
          <div
            key={idx}
            className={`rounded-xl border transition-colors ${
              isOpen
                ? 'border-burgundy/35 bg-surface shadow-xs'
                : 'border-hairline bg-surface/90 hover:border-hairline-strong'
            }`}
          >
            <h3>
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left text-base font-medium text-ink transition-colors hover:text-burgundy"
              >
                <span className={isOpen ? 'text-burgundy transition-colors' : ''}>
                  {item.question}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isOpen
                      ? 'border-burgundy bg-burgundy text-cream'
                      : 'border-hairline-strong bg-canvas text-ink-muted'
                  }`}
                >
                  <Plus
                    className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'rotate-45' : 'rotate-0'
                    }`}
                    strokeWidth={1.75}
                  />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    height: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.22, ease: 'easeOut' },
                  }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 pr-12 sm:px-6 text-sm leading-relaxed text-ink-secondary">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  if (layout === 'split') {
    return (
      <section className={`border-t border-hairline bg-surface-muted/45 ${className}`.trim()}>
        <SchemaScript graph={buildGraph([faqNode])} />
        <div className="container py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="spec-label text-burgundy">Answers</p>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-ink">
                {heading}
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Everything you should know about heavyweight fleece GSM, sizing, and inspecting your parcel before payment.
              </p>
              <div className="pt-2">
                <KineticButton href="/faq" variant="outline" size="sm">
                  View all FAQ
                </KineticButton>
              </div>
            </div>

            <div className="lg:col-span-8">{accordionCards}</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`border-t border-hairline pt-12 ${className}`.trim()}>
      <SchemaScript graph={buildGraph([faqNode])} />
      <div className="mb-8">
        <p className="spec-label text-burgundy mb-2">Answers</p>
        <h2 className="text-2xl md:text-3xl font-medium text-ink">{heading}</h2>
      </div>
      {accordionCards}
    </section>
  );
}
