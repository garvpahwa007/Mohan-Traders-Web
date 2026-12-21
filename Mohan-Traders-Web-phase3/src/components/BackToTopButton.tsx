import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { MOTION_EASE } from './MotionPrimitives';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 500);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={handleClick}
          aria-label="Back to top"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: prefersReduced ? 0 : 0.2, ease: MOTION_EASE }}
          whileTap={prefersReduced ? undefined : { scale: 0.95 }}
          className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] right-4 md:bottom-[82px] md:right-[28px] z-30 w-11 h-11 rounded-[3px] bg-white text-forest-dark border border-input-border shadow-sm hover:bg-forest hover:text-gold hover:border-forest transition-colors flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ArrowUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
