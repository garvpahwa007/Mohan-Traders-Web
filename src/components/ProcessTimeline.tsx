import { motion, useReducedMotion } from 'framer-motion';
import { BUSINESS_PROCESS_STEPS } from '@/config/siteContent';
import { MOTION_EASE, STAGGER_STEP } from './MotionPrimitives';

export function ProcessTimeline() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative">
      {/* Desktop Top Connecting Rule */}
      <div className="hidden lg:block h-[1px] bg-border mb-8 overflow-hidden">
        <motion.div
          initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: MOTION_EASE }}
          className="h-full w-full bg-gold origin-left"
        />
      </div>

      {/* Mobile Left Vertical Rule */}
      <div
        aria-hidden="true"
        className="lg:hidden absolute left-[11px] top-2 bottom-2 w-[1px] bg-border overflow-hidden"
      >
        <motion.div
          initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: MOTION_EASE }}
          className="h-full w-full bg-gold origin-top"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-6">
        {BUSINESS_PROCESS_STEPS.map((item, idx) => (
          <motion.div
            key={item.step}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: prefersReduced ? 0 : 0.08 + idx * (STAGGER_STEP * 1.25),
              ease: MOTION_EASE,
            }}
            className="relative pl-9 lg:pl-0"
          >
            <span className="lg:hidden absolute left-0 top-1 flex items-center justify-center w-6 h-6 bg-white border border-gold text-[10px] font-bold text-forest-dark tabular-nums">
              {item.step}
            </span>
            <p className="hidden lg:block font-heading text-sm font-bold text-gold-text tracking-[0.08em] mb-3 tabular-nums">
              {item.step}
            </p>
            <h3 className="font-heading text-[16.5px] font-bold text-forest-dark">
              {item.title}
            </h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              {item.description}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
