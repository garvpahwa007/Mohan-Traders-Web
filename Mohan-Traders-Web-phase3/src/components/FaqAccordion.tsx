import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/config/siteContent';
import { MOTION_EASE } from './MotionPrimitives';

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReduced = useReducedMotion();

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="divide-y divide-border border-t border-b border-border">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-btn-${index}`;

        return (
          <div key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="w-full min-h-[52px] py-4 sm:py-5 flex items-center justify-between gap-4 sm:gap-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest group"
              >
                <span className="font-heading text-[15.5px] sm:text-[17px] leading-snug font-semibold text-forest-dark group-hover:text-forest transition-colors">
                  {item.question}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.22, ease: MOTION_EASE }}
                  className="shrink-0 w-8 h-8 flex items-center justify-center text-forest-dark/70 group-hover:text-forest transition-colors"
                >
                  <Plus className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{
                    height: { duration: prefersReduced ? 0 : 0.26, ease: MOTION_EASE },
                    opacity: { duration: prefersReduced ? 0 : 0.18, ease: 'easeOut' },
                  }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-2 sm:pr-8 text-muted text-[14.5px] sm:text-[15px] leading-relaxed">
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
}
