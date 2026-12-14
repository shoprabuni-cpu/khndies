import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

/**
 * Razor-thin 2px spring-smoothed scroll progress hairline fixed beneath the navbar
 */
export function ScrollProgressBar({ dark }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className={`fixed top-[60px] left-0 right-0 h-[2px] origin-left z-50 pointer-events-none transition-colors duration-300 ${
        dark ? 'bg-white' : 'bg-[#B92828]'
      }`}
    />
  );
}

/**
 * Editorial Masked Display Headline Reveal (rises cleanly from behind a razor clipping line)
 */
export function MaskedHeading({ children, className = '', delay = 0 }) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '105%', opacity: 0.01 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.72, delay, ease: LUXURY_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Swiss Hairline Divider that draws smoothly left-to-right on scroll arrival
 */
export function DrawHairline({ className = '', dark = false, delay = 0.08 }) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.85, delay, ease: LUXURY_EASE }}
      className={`origin-left h-[1px] w-full ${
        dark ? 'bg-white/20' : 'bg-[#0D0C0B]/20'
      } ${className}`}
    />
  );
}

/**
 * Subtle Architectural Staggered Rise for Editorial Blocks & Cards
 */
export function EditorialRise({ children, className = '', delay = 0, y = 30 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.68, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
