import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1150);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#EFECE7] cursor-pointer select-none px-6"
        >
          <div className="flex items-center gap-5 mb-6">
            {[0, 1, 2].map((step) => (
              <motion.img
                key={step}
                src="/assets/brand/footprints-dark.svg"
                alt=""
                nopin="nopin"
                data-pin-nopin="true"
                className="w-7 h-7"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: [0, 1, 0.22], y: [10, 0, -3] }}
                transition={{ delay: step * 0.18, duration: 0.7, ease: 'easeOut' }}
              />
            ))}
          </div>

          <p className="font-grotesque text-xl md:text-2xl font-semibold tracking-[0.22em] text-[#11100F] uppercase">
            MZ-KHANDIES
          </p>
          <p className="font-micro text-[9px] text-[#767169] mt-1.5">
            KOLLECTION · ACCRA
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
