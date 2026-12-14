import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { showroomSound } from '../utils/soundEngine';

/**
 * Signature 2-Layer "Drop Into Mz-Khandies Bag" Physics Overlay
 * Supports `fromHanger: true` — clips off the wooden hanger top so ONLY the garment body
 * detaches and drops straight down INTO the open mouth of the 2-layer paper bag!
 */
export default function BagDropOverlay({ dropEvent, onFinish }) {
  const [caught, setCaught] = useState(false);

  useEffect(() => {
    if (!dropEvent) return;
    setCaught(false);

    const catchTimer = setTimeout(() => {
      setCaught(true);
      showroomSound.playBagCatch();
    }, 540);
    const doneTimer = setTimeout(() => {
      onFinish?.();
    }, 1360);

    return () => {
      clearTimeout(catchTimer);
      clearTimeout(doneTimer);
    };
  }, [dropEvent, onFinish]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const bagWidth = vw < 640 ? 215 : 265;
  const bagHeight = Math.round(bagWidth * (900 / 578));
  const bagBottom = 18;
  const bagCenterX = vw / 2;
  const bagMouthY = vh - bagBottom - bagHeight * 0.66;
  const bagDeepInsideY = vh - bagBottom - bagHeight * 0.35;

  const startX = dropEvent?.startRect
    ? dropEvent.startRect.left + dropEvent.startRect.width / 2
    : vw * 0.5;
  const startY = dropEvent?.startRect
    ? dropEvent.startRect.top + dropEvent.startRect.height / 2
    : vh * 0.42;
  const startSize = dropEvent?.startRect
    ? Math.min(240, Math.max(115, dropEvent.startRect.width * 0.9))
    : 155;

  const fromHanger = Boolean(dropEvent?.fromHanger);

  return (
    <AnimatePresence>
      {dropEvent && (
        <div
          key={dropEvent.id}
          className="fixed inset-0 z-[90] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {/* LAYER 1 (BACK): Handles + Open Dark Shadowed Interior */}
          <motion.div
            initial={{ y: bagHeight + 60, opacity: 0, scale: 0.92 }}
            animate={
              caught
                ? {
                    y: [0, 9, -2, 0],
                    scaleX: [1, 1.045, 0.985, 1],
                    scaleY: [1, 0.945, 1.02, 1],
                    opacity: 1,
                  }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: bagHeight + 80, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.4, ease: 'easeOut' } : { type: 'spring', stiffness: 330, damping: 25 }
            }
            style={{
              width: bagWidth,
              height: bagHeight,
              bottom: bagBottom,
              left: '50%',
              marginLeft: -bagWidth / 2,
              zIndex: 1,
            }}
            className="fixed"
          >
            <img
              src="/assets/brand/bag-back.webp"
              alt=""
              nopin="nopin"
              data-pin-nopin="true"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_24px_38px_rgba(17,16,15,0.22)]"
            />
          </motion.div>

          {/* LAYER 2 (MIDDLE): Flying Garment (hanger clipped away if detached from rail!) */}
          <motion.div
            initial={{
              x: startX - startSize / 2,
              y: startY - startSize / 2,
              width: startSize,
              height: startSize,
              scale: 1,
              rotate: fromHanger ? 0 : -4,
              opacity: 1,
            }}
            animate={{
              x: [
                startX - startSize / 2,
                (startX + bagCenterX) / 2 - startSize / 2,
                bagCenterX - startSize / 2,
                bagCenterX - startSize / 2,
              ],
              y: fromHanger
                ? [
                    startY - startSize / 2,
                    startY - startSize / 2 + 28,
                    bagMouthY - startSize * 0.45,
                    bagDeepInsideY - startSize * 0.28,
                  ]
                : [
                    startY - startSize / 2,
                    Math.min(startY, bagMouthY) - 105,
                    bagMouthY - startSize * 0.45,
                    bagDeepInsideY - startSize * 0.28,
                  ],
              scale: [1, 0.92, 0.62, 0.46],
              rotate: fromHanger ? [0, -3, 2, 0] : [-4, 6, -3, 0],
              opacity: [1, 1, 1, 0],
            }}
            transition={{
              duration: 0.68,
              times: [0, 0.34, 0.72, 1],
              ease: [0.22, 0.85, 0.36, 1],
            }}
            className="fixed top-0 left-0 flex items-center justify-center"
            style={{ zIndex: 2 }}
          >
            <img
              src={dropEvent.image}
              alt=""
              nopin="nopin"
              data-pin-nopin="true"
              style={fromHanger ? { clipPath: 'inset(24% 0 0 0)' } : undefined}
              className="w-full h-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.22)]"
            />
          </motion.div>

          {/* LAYER 3 (FRONT): Front Paper Face Occluding Garment as It Enters */}
          <motion.div
            initial={{ y: bagHeight + 60, opacity: 0, scale: 0.92 }}
            animate={
              caught
                ? {
                    y: [0, 9, -2, 0],
                    scaleX: [1, 1.045, 0.985, 1],
                    scaleY: [1, 0.945, 1.02, 1],
                    opacity: 1,
                  }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: bagHeight + 80, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.4, ease: 'easeOut' } : { type: 'spring', stiffness: 330, damping: 25 }
            }
            style={{
              width: bagWidth,
              height: bagHeight,
              bottom: bagBottom,
              left: '50%',
              marginLeft: -bagWidth / 2,
              zIndex: 3,
            }}
            className="fixed"
          >
            <img
              src="/assets/brand/bag-front.webp"
              alt=""
              nopin="nopin"
              data-pin-nopin="true"
              className="absolute inset-0 w-full h-full object-contain"
            />

            <AnimatePresence>
              {caught && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: -14 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#11100F] text-[#EFECE7] px-3.5 py-1.5 font-micro text-[9px] shadow-lg"
                >
                  ✓ {dropEvent.label || 'IN BAG'}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
