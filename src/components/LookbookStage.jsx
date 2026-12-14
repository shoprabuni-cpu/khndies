import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LOOKBOOK_LOOKS, formatPrice } from '../data/showroomData';
import { showroomSound } from '../utils/soundEngine';

/**
 * ROOM 01 — High-Contrast Frameless Continuous Drag-Scrubbing 3D Lookbook
 * Unified desktop & mobile architecture: real 3D depth-layered runway with visible flanking looks
 * + immediate 2-column transparent garment cutouts side-by-side (zero hidden sheets!).
 */
export default function LookbookStage({
  currency,
  looks: propLooks,
  onAddToBag,
  onAddMultipleToBag,
}) {
  const looks = propLooks && propLooks.length ? propLooks : LOOKBOOK_LOOKS;
  const total = looks.length;

  const [scrub, setScrub] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [addedFeedback, setAddedFeedback] = useState({});
  const [isMobile, setIsMobile] = useState(false);

  const targetScrubRef = useRef(0);
  const currentScrubRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startScrub: 0, moved: false });
  const pieceImgRefs = useRef({});
  const lastSnappedIdxRef = useRef(0);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetScrubRef.current - currentScrubRef.current;
      const step = diff * 0.14;
      currentScrubRef.current += step;
      if (Math.abs(diff) > 0.0005 || Math.abs(step) > 0.0005) {
        setScrub(currentScrubRef.current);
        setVelocity(step);
      } else {
        setVelocity(0);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeIndex = ((Math.round(scrub) % total) + total) % total;
  const activeLook = looks[activeIndex] || looks[0];

  // Dynamically derive chapter tabs from live looks (keeps PIECES / TERRA / UNFOLDING + any new collection!)
  const chapterTabs = [];
  const seenKeys = new Set();
  looks.forEach((lk, idx) => {
    if (!seenKeys.has(lk.collectionKey)) {
      seenKeys.add(lk.collectionKey);
      const shortTitle =
        lk.collectionTitle === 'PIECES OF ME'
          ? 'PIECES'
          : lk.collectionTitle.slice(0, 12).toUpperCase();
      chapterTabs.push({ key: lk.collectionKey, label: shortTitle, idx });
    }
  });

  useEffect(() => {
    if (activeIndex !== lastSnappedIdxRef.current) {
      lastSnappedIdxRef.current = activeIndex;
      setActiveAngleIdx(0);
      showroomSound.playTick();
    }
  }, [activeIndex]);

  const jumpToIndex = useCallback(
    (targetIdx) => {
      const curMod = ((Math.round(targetScrubRef.current) % total) + total) % total;
      let delta = targetIdx - curMod;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;
      targetScrubRef.current = Math.round(targetScrubRef.current) + delta;
    },
    [total]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') targetScrubRef.current = Math.round(targetScrubRef.current) + 1;
      if (e.key === 'ArrowLeft') targetScrubRef.current = Math.round(targetScrubRef.current) - 1;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startScrub: targetScrubRef.current,
      moved: false,
      axis: null,
    };
    // Only capture mouse pointers; touch pointers must remain free for native vertical page scrolling!
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    if (!dragRef.current.axis) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        // Vertical scroll gesture — release immediately so the page scrolls smoothly
        dragRef.current.active = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        dragRef.current.axis = 'x';
      } else {
        return;
      }
    }

    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    targetScrubRef.current = dragRef.current.startScrub - dx / (isMobile ? 210 : 310);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    targetScrubRef.current = Math.round(targetScrubRef.current);
  };

  const getSizeForPiece = (piece) => selectedSizes[piece.id] || piece.sizes[1] || piece.sizes[0];

  const handleAddPiece = (piece) => {
    const size = getSizeForPiece(piece);
    const imgNode = pieceImgRefs.current[piece.id];
    const startRect = imgNode ? imgNode.getBoundingClientRect() : null;
    onAddToBag(
      {
        id: piece.id,
        name: piece.name,
        category: piece.category,
        priceGHS: piece.priceGHS,
        size,
        image: piece.cutout,
      },
      startRect
    );
    setAddedFeedback((p) => ({ ...p, [piece.id]: true }));
    setTimeout(() => setAddedFeedback((p) => ({ ...p, [piece.id]: false })), 1500);
  };

  const handleCompleteLook = () => {
    const items = activeLook.pieces.map((piece) => ({
      id: piece.id,
      name: piece.name,
      category: piece.category,
      priceGHS: piece.priceGHS,
      size: getSizeForPiece(piece),
      image: piece.cutout,
    }));
    const first = activeLook.pieces[0];
    const startRect =
      first && pieceImgRefs.current[first.id]
        ? pieceImgRefs.current[first.id].getBoundingClientRect()
        : null;
    onAddMultipleToBag(items, startRect, `${activeLook.pieces.length} PIECES IN BAG`);
  };

  const bundleTotalGHS = activeLook.pieces.reduce((s, p) => s + p.priceGHS, 0);
  const motionBlurPx = Math.min(4.8, Math.abs(velocity) * 28);

  return (
    <section
      id="lookbook"
      style={{ backgroundColor: activeLook.moodBg }}
      className="relative w-full min-h-screen pt-[56px] md:pt-16 flex flex-col justify-between transition-colors duration-700 border-b border-[#0D0C0B]/15 overflow-hidden"
    >
      <div className="flex-1 max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 py-3 sm:py-5 md:py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
        {/* LEFT (~54%): Continuous 3D Depth-Layered Runway Scrub Stage — Scaled Cleanly on Mobile */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-center">
          <div className="relative w-full flex items-center justify-center">
            <div
              data-cursor="SLIDE"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative w-full h-[325px] sm:h-[470px] lg:h-[540px] flex items-center justify-center select-none touch-pan-y"
            >
              {looks.map((look, idx) => {
                let offset = idx - scrub;
                while (offset > total / 2) offset -= total;
                while (offset < -total / 2) offset += total;

                const absOff = Math.abs(offset);
                if (absOff > 1.75) return null;

                const isFront = absOff < 0.45;
                const translateX = offset * (isMobile ? 128 : 225);
                const scale = Math.max(0.68, 1 - absOff * 0.25);
                const opacity = Math.max(0.18, 1 - absOff * 0.54);
                const depthBlur = absOff * 1.4 + motionBlurPx;
                const zIndex = Math.round(30 - absOff * 10);

                const activeGalleryShot =
                  isFront && activeAngleIdx > 0 && look.gallery[activeAngleIdx]
                    ? look.gallery[activeAngleIdx]
                    : null;
                const imgSrc = activeGalleryShot ? activeGalleryShot.src : look.mainImage;
                const isVideoShot = Boolean(activeGalleryShot?.isVideo);

                return (
                  <div
                    key={look.id}
                    onClick={() => {
                      if (!dragRef.current.moved && !isFront) jumpToIndex(idx);
                    }}
                    style={{
                      transform: `translate3d(${translateX}px, ${absOff * 14}px, 0) scale(${scale})`,
                      opacity,
                      zIndex,
                      filter: depthBlur > 0.15 ? `blur(${depthBlur.toFixed(2)}px)` : 'none',
                      willChange: 'transform, opacity, filter',
                    }}
                    className="absolute w-[54vw] max-w-[205px] sm:w-[54%] sm:max-w-[355px] aspect-[2/3] overflow-hidden bg-[#191715] shadow-[0_20px_42px_rgba(13,12,11,0.18)]"
                  >
                    {isVideoShot ? (
                      <video
                        key={imgSrc}
                        src={imgSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={imgSrc}
                        alt={look.collectionTitle}
                        draggable={false}
                        nopin="nopin"
                        data-pin-nopin="true"
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Clearly Visible Prev / Next Navigation Buttons */}
            <button
              onClick={() => (targetScrubRef.current = Math.round(targetScrubRef.current) - 1)}
              aria-label="Previous look"
              className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-40 w-8 h-8 sm:w-10 sm:h-10 bg-[#F2EFEA]/95 border border-[#0D0C0B] text-[#0D0C0B] flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              onClick={() => (targetScrubRef.current = Math.round(targetScrubRef.current) + 1)}
              aria-label="Next look"
              className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-40 w-8 h-8 sm:w-10 sm:h-10 bg-[#F2EFEA]/95 border border-[#0D0C0B] text-[#0D0C0B] flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Crisp Visible Angle Switcher + Counter */}
          <div className="w-full max-w-[460px] mt-2.5 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#0D0C0B]/20 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {activeLook.gallery.map((shot, idx) => (
                <button
                  key={shot.label}
                  onClick={() => {
                    setActiveAngleIdx(idx);
                    showroomSound.playTick();
                  }}
                  className={`px-2 sm:px-2.5 py-1 font-micro text-[9px] sm:text-[10px] border transition-colors cursor-pointer ${
                    activeAngleIdx === idx
                      ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                      : 'border-[#0D0C0B]/30 text-[#0D0C0B] hover:border-[#0D0C0B]'
                  }`}
                >
                  {shot.label}
                </button>
              ))}
            </div>

            <span className="font-micro text-[9.5px] sm:text-[11px] text-[#0D0C0B] font-bold">
              LOOK {activeLook.number} / 0{total}
            </span>
          </div>
        </div>

        {/* RIGHT (~46%): High-Contrast Borderless "IN THIS LOOK" Panel — Immediate 2-Col Pieces on Mobile Too */}
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLook.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {/* Collection Header + High-Contrast Chapter Buttons */}
              <div className="flex flex-wrap items-start justify-between gap-2.5 pb-3 border-b border-[#0D0C0B]/20">
                <div>
                  <p className="font-micro text-[9px] sm:text-[10px] text-[#433F3A]">SHOP THIS LOOK</p>
                  <h1 className="font-grotesque text-xl sm:text-3xl font-bold text-[#0D0C0B] mt-0.5 leading-none">
                    {activeLook.collectionTitle}
                  </h1>
                  <p className="font-micro text-[9px] sm:text-[10px] text-[#433F3A] mt-1">
                    {activeLook.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                  {chapterTabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => jumpToIndex(tab.idx)}
                      className={`px-2 sm:px-2.5 py-1 sm:py-1.5 font-micro text-[8.5px] sm:text-[10px] border transition-colors cursor-pointer ${
                        activeLook.collectionKey === tab.key
                          ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                          : 'border-[#0D0C0B]/30 text-[#0D0C0B] hover:border-[#0D0C0B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Readable Editorial Story */}
              <p className="mt-2.5 text-[12px] sm:text-[13.5px] text-[#2F2C28] leading-relaxed">
                {activeLook.story}
              </p>

              {/* Floating Transparent Garments — Crisp 2-Column Grid on BOTH Mobile & Desktop */}
              <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-3.5 sm:gap-6">
                {activeLook.pieces.map((piece) => {
                  const currentSize = getSizeForPiece(piece);
                  const isAdded = addedFeedback[piece.id];
                  return (
                    <div key={piece.id} className="group flex flex-col justify-between">
                      <div className="h-28 sm:h-44 flex items-center justify-center mb-2 sm:mb-3">
                        <img
                          ref={(el) => {
                            pieceImgRefs.current[piece.id] = el;
                          }}
                          src={piece.cutout}
                          alt={piece.name}
                          nopin="nopin"
                          data-pin-nopin="true"
                          className="max-h-full max-w-full object-contain drop-shadow-[0_14px_18px_rgba(13,12,11,0.14)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="pt-2.5 sm:pt-3 border-t border-[#0D0C0B]/20">
                        <h3 className="text-[11.5px] sm:text-[13px] font-semibold text-[#0D0C0B] leading-snug line-clamp-2">
                          {piece.name}
                        </h3>
                        <p className="text-[10px] sm:text-[11.5px] text-[#433F3A] mt-0.5 truncate">
                          {piece.category}
                        </p>
                        <p className="font-micro text-[11px] sm:text-[12px] font-bold text-[#0D0C0B] mt-1 sm:mt-1.5">
                          {formatPrice(piece.priceGHS, currency)}
                        </p>

                        {/* High-Contrast Compact Size Selector */}
                        <div className="mt-2 flex items-center gap-1 sm:gap-1.5 flex-wrap">
                          {piece.sizes.map((sz) => (
                            <button
                              key={sz}
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [piece.id]: sz }))
                              }
                              className={`min-w-[24px] sm:min-w-[30px] h-6 sm:h-7 px-1.5 sm:px-2 font-micro text-[9px] sm:text-[10px] border transition-colors cursor-pointer ${
                                currentSize === sz
                                  ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                                  : 'bg-white/60 border-[#0D0C0B]/40 text-[#0D0C0B] hover:border-[#0D0C0B]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>

                        {/* Unmistakable Solid Black ADD Button */}
                        <button
                          onClick={() => handleAddPiece(piece)}
                          className={`mt-2.5 sm:mt-3 w-full h-8 sm:h-10 font-micro text-[9.5px] sm:text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                            isAdded
                              ? 'bg-[#B92828] text-white'
                              : 'bg-[#0D0C0B] text-white hover:bg-[#B92828]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span>ADDED</span>
                            </>
                          ) : (
                            <span>ADD TO BAG</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bold Full-Width COMPLETE THE LOOK Bar */}
              <button
                onClick={handleCompleteLook}
                className="mt-4 sm:mt-5 w-full h-11 sm:h-12 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors px-4 sm:px-5 flex items-center justify-between cursor-pointer"
              >
                <span className="font-micro text-[10px] sm:text-[11px] font-bold">
                  BUY THE FULL LOOK
                </span>
                <span className="font-micro text-[11px] sm:text-[12px] font-bold">
                  {formatPrice(bundleTotalGHS, currency)}
                </span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Clear Bottom Continuity Strip */}
      <div className="max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 pb-3.5 pt-1.5 flex items-center justify-between font-micro text-[9px] sm:text-[10px] text-[#3D3934]">
        <span>SLIDE OR TAP ARROWS FOR MORE LOOKS</span>
        <a
          href="#the-rail"
          className="inline-flex items-center gap-1.5 sm:gap-2 text-[#0D0C0B] font-bold hover:text-[#B92828] transition-colors border-b border-[#0D0C0B] pb-0.5"
        >
          <span>BROWSE THE RAIL</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
