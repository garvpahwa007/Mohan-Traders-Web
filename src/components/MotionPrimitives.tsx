import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;
export const STAGGER_STEP = 0.08;

function useIsSmallScreen(): boolean {
  const [isSmall, setIsSmall] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsSmall(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isSmall;
}

export function FadeUp({ children, delay = 0, className = '' }: RevealProps) {
  const prefersReduced = useReducedMotion();
  const isSmall = useIsSmallScreen();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: isSmall ? 12 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: isSmall ? 0.38 : 0.55,
        delay: isSmall ? Math.min(delay, 0.08) : delay,
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageReveal({ children, delay = 0, className = '' }: RevealProps) {
  const prefersReduced = useReducedMotion();
  const isSmall = useIsSmallScreen();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  if (isSmall) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.38, ease: MOTION_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, clipPath: 'inset(3% 0% 0% 0%)', scale: 1.02 }}
      whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered fade-up for a group of cards. Children must use StaggerItem.
 * Animates opacity and transform only, so it causes no layout shift.
 */
export function StaggerGroup({ children, className = '' }: { children: ReactNode; className?: string }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }: { children: ReactNode; className?: string }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: MOTION_EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function CountUpNumber({
  target,
  suffix = '+',
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReduced = useReducedMotion();
  // Starts at 0 and counts up once when it scrolls into view. Reduced-motion
  // users get the final value immediately (layout effect, so no flash).
  const [displayValue, setDisplayValue] = useState(0);
  const hasStarted = useRef(false);

  useLayoutEffect(() => {
    if (prefersReduced) setDisplayValue(target);
  }, [prefersReduced, target]);

  useEffect(() => {
    if (!inView || prefersReduced || hasStarted.current) return;
    hasStarted.current = true;

    let frameId = 0;
    let last = -1;
    const duration = 1500;
    const startTime = performance.now();

    const frame = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(eased * target);
      if (next !== last) {
        last = next;
        setDisplayValue(next);
      }
      if (progress < 1) {
        frameId = requestAnimationFrame(frame);
      } else {
        setDisplayValue(target);
      }
    };

    frameId = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(frameId);
  }, [inView, prefersReduced, target]);

  return (
    // The invisible copy reserves the final width so the count does not shift
    // the layout. Screen readers hear the final value once, not each frame.
    <span ref={ref} className="relative inline-grid tabular-nums">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {target}
        {suffix}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {displayValue}
        {suffix}
      </span>
      <span className="sr-only">
        {target}
        {suffix}
      </span>
    </span>
  );
}
