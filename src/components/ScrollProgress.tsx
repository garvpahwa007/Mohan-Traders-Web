import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Thin gold bar fixed to the top of the viewport that fills as the page scrolls.
 * It only animates transform, so it causes no layout shift.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gold"
    />
  );
}
