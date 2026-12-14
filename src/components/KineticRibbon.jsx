import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';

const RIBBON_PHRASES = [
  'WALKER OF CREATIVITY',
  'PIECES OF ME',
  'TERRA',
  'UNFOLDING',
  'AGBADA COLLECTION',
  'THE KAFTAN HOUSE',
  'ACCRA · WORLDWIDE DELIVERY',
];

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

/**
 * Velocity-Reactive Architectural Kinetic Brand Ribbon
 * Glides smoothly across the viewport, dynamically accelerating and reversing direction
 * in response to vertical scroll velocity.
 */
export default function KineticRibbon() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 4.5], { clamp: false });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionRef.current * -1.4 * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionRef.current = -1;
    else if (vf > 0) directionRef.current = 1;
    moveBy += directionRef.current * moveBy * Math.min(3.5, Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  return (
    <div
      aria-hidden="true"
      className="w-full bg-[#0D0C0B] text-[#F2EFEA] border-y border-white/15 py-4 overflow-hidden select-none"
    >
      <motion.div style={{ x }} className="flex whitespace-nowrap will-change-transform">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center flex-shrink-0">
            {RIBBON_PHRASES.map((phrase) => (
              <span key={`${dup}-${phrase}`} className="inline-flex items-center">
                <span className="font-micro text-[11px] sm:text-[12px] tracking-[0.26em] text-[#F2EFEA] px-6 sm:px-8">
                  {phrase}
                </span>
                <img
                  src="/assets/brand/footprints-light.svg"
                  alt=""
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-4 h-4 opacity-80"
                />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
