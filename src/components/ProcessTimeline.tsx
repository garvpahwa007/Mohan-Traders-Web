import { motion, useReducedMotion } from 'framer-motion';
import { BUSINESS_PROCESS_STEPS } from '@/config/siteContent';
import { FeatureIcon } from './FeatureIcon';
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
        className="lg:hidden absolute left-[17px] top-2 bottom-2 w-[1px] bg-border overflow-hidden"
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
            className="relative pl-14 lg:pl-0"
          >
            <span className="absolute left-0 top-0 lg:static flex items-center justify-center w-9 h-9 lg:mb-5 rounded-[3px] bg-white border border-gold text-forest-natural">
              <FeatureIcon name={item.icon} className="w-4.5 h-4.5" />
            </span>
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
