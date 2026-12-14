import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { RAIL_ITEMS, formatPrice, buildWhatsAppUrl } from '../data/showroomData';
import { showroomSound } from '../utils/soundEngine';
import { MaskedHeading, LUXURY_EASE } from './ShowroomReveal';

/**
 * ROOM 02 — "The Rail"
 * 9 aligned transparent garments hanging on a drawn metallic showroom rod.
 * Clicking any garment opens the in-place focus stage featuring a 3-View Spatial Drag Carousel
 * (Center active view + softly fainted flanking On-Body & Detail views you can drag or tap!).
 */
export default function TheRail({
  currency,
  items = RAIL_ITEMS,
  onAddToBag,
  onOpenSizeGuide,
  onLockScroll,
}) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [focusScrub, setFocusScrub] = useState(0); // continuous 0..2 carousel float (0=Hanger, 1=On Body, 2=Detail)
  const [selectedSize, setSelectedSize] = useState('M');
  const [swayAngle, setSwayAngle] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);
  const [detaching, setDetaching] = useState(false);

  const railScrollRef = useRef(null);
  const focusImgRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, lastX: 0, moved: false });
  const swayTimer = useRef(null);

  // Focus 3-view carousel physics refs
  const focusTargetRef = useRef(0);
  const focusCurrentRef = useRef(0);
  const focusDragRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false });
  const lastFocusIdxRef = useRef(0);

  useEffect(() => {
    if (!selectedItem) return;
    let rafId = 0;
    const tick = () => {
      const diff = focusTargetRef.current - focusCurrentRef.current;
      if (Math.abs(diff) > 0.0005) {
        focusCurrentRef.current += diff * 0.16;
        setFocusScrub(focusCurrentRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedItem]);

  const activeViewIdx = ((Math.round(focusScrub) % 3) + 3) % 3;

  useEffect(() => {
    if (selectedItem && activeViewIdx !== lastFocusIdxRef.current) {
      lastFocusIdxRef.current = activeViewIdx;
      showroomSound.playTick();
    }
  }, [activeViewIdx, selectedItem]);

  // Lock background scroll on mobile when the native Rail product sheet is open
  useEffect(() => {
    if (!selectedItem) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (!isMobile) return;
    onLockScroll?.(true);
    return () => onLockScroll?.(false);
  }, [selectedItem, onLockScroll]);

  const jumpFocusView = (targetIdx) => {
    const curMod = ((Math.round(focusTargetRef.current) % 3) + 3) % 3;
    let delta = targetIdx - curMod;
    if (delta > 1.5) delta -= 3;
    if (delta < -1.5) delta += 3;
    focusTargetRef.current = Math.round(focusTargetRef.current) + delta;
  };

  const handleFocusPointerDown = (e) => {
    focusDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: focusTargetRef.current,
      moved: false,
      axis: null,
    };
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const handleFocusPointerMove = (e) => {
    if (!focusDragRef.current.active) return;
    const dx = e.clientX - focusDragRef.current.startX;
    const dy = e.clientY - focusDragRef.current.startY;
    if (!focusDragRef.current.axis) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        focusDragRef.current.active = false;
        return;
      }
      if (Math.abs(dx) > 8) focusDragRef.current.axis = 'x';
      else return;
    }
    if (Math.abs(dx) > 6) focusDragRef.current.moved = true;
    focusTargetRef.current = focusDragRef.current.startTarget - dx / 220;
  };

  const handleFocusPointerUp = () => {
    if (!focusDragRef.current.active) return;
    focusDragRef.current.active = false;
    focusTargetRef.current = Math.round(focusTargetRef.current);
  };

  const triggerSway = (velocity) => {
    const clamped = Math.max(-13, Math.min(13, -velocity * 0.42));
    setSwayAngle(clamped);
    showroomSound.playRailSlide();
    clearTimeout(swayTimer.current);
    swayTimer.current = setTimeout(() => setSwayAngle(0), 150);
  };

  const handleRailMouseDown = (e) => {
    if (selectedItem) return;
    const el = railScrollRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleRailMouseMove = (e) => {
    if (!dragState.current.active || selectedItem) return;
    const el = railScrollRef.current;
    if (!el) return;
    const dx = e.clientX - dragState.current.startX;
    const vx = e.clientX - dragState.current.lastX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    dragState.current.lastX = e.clientX;
    el.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
    triggerSway(vx);
  };

  const handleRailMouseUp = () => {
    dragState.current.active = false;
    setSwayAngle(0);
  };

  const scrollRailBy = (delta) => {
    const el = railScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
    triggerSway(delta > 0 ? -18 : 18);
  };

  const handleTakeDown = (item) => {
    if (dragState.current.moved) return;
    showroomSound.playTick();
    setSelectedItem(item);
    focusTargetRef.current = 0;
    focusCurrentRef.current = 0;
    lastFocusIdxRef.current = 0;
    setFocusScrub(0);
    setSelectedSize('M');
    setAddedFlash(false);
    setDetaching(false);
  };

  const handleAddSelected = () => {
    if (!selectedItem) return;
    const rect = focusImgRef.current ? focusImgRef.current.getBoundingClientRect() : null;
    const isHangerView = activeViewIdx === 0;

    if (isHangerView) {
      setDetaching(true);
      setTimeout(() => setDetaching(false), 1150);
    }

    onAddToBag(
      {
        id: selectedItem.id,
        name: selectedItem.name,
        category: selectedItem.collection,
        priceGHS: selectedItem.priceGHS,
        size: selectedSize,
        image: selectedItem.railImage,
      },
      rect,
      { fromHanger: isHangerView }
    );

    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1600);
  };

  // Build the 3 views for the selected outfit
  const focusSlides = selectedItem
    ? [
        {
          id: 'hanger',
          label: 'ON HANGER',
          src: selectedItem.railImage,
          isCutout: true,
          macroZoom: false,
        },
        {
          id: 'editorial',
          label: 'ON MODEL',
          src: selectedItem.editorialImage,
          isCutout: selectedItem.editorialImage === selectedItem.railImage,
          macroZoom: false,
        },
        {
          id: 'detail',
          label: 'CLOSE-UP',
          src: selectedItem.detailImage,
          isCutout: false,
          macroZoom: selectedItem.detailImage === selectedItem.railImage,
        },
      ]
    : [];

  return (
    <section
      id="the-rail"
      className="relative w-full md:min-h-screen bg-[#EFECE7] text-[#0D0C0B] pt-14 pb-8 md:pt-22 md:pb-10 overflow-hidden flex flex-col justify-between border-b border-[#0D0C0B]/15"
    >
      {/* Top High-Contrast Action Strip */}
      <div className="max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 flex items-center justify-between gap-2 z-20 min-h-[36px]">
        <span className="font-micro text-[9.5px] sm:text-[11px] text-[#2F2C28]">
          {selectedItem
            ? selectedItem.collection
            : `${String(items.length).padStart(2, '0')} OUTFITS ON THE RAIL · TAP ANY PIECE TO VIEW`}
        </span>

        {!selectedItem ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollRailBy(-340)}
              className="h-9 px-3.5 border border-[#0D0C0B] bg-[#F2EFEA] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
              aria-label="Slide rail left"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>LEFT</span>
            </button>
            <button
              onClick={() => scrollRailBy(340)}
              className="h-9 px-3.5 border border-[#0D0C0B] bg-[#F2EFEA] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[10px] inline-flex items-center gap-1.5 cursor-pointer"
              aria-label="Slide rail right"
            >
              <span>RIGHT</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              showroomSound.playTick();
              setSelectedItem(null);
            }}
            className="h-9 px-4 border border-[#0D0C0B] bg-[#0D0C0B] text-white hover:bg-[#B92828] hover:border-[#B92828] transition-colors font-micro text-[10px] cursor-pointer"
          >
            ← BACK TO RAIL
          </button>
        )}
      </div>

      {/* MAIN INTERACTIVE RAIL STAGE */}
      <div className="relative w-full my-4 flex-1 flex items-center">
        <motion.div
          animate={{
            opacity: selectedItem ? 0.1 : 1,
            filter: selectedItem ? 'blur(6px)' : 'blur(0px)',
            scale: selectedItem ? 0.97 : 1,
          }}
          transition={{ duration: 0.42, ease: LUXURY_EASE }}
          className={`relative w-full ${selectedItem ? 'pointer-events-none' : ''}`}
        >
          {/* Matte-Obsidian Brushed Showroom Bar — Draws Across Viewport on Scroll Arrival */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: LUXURY_EASE }}
            className="origin-left absolute left-0 right-0 top-[7px] sm:top-[12px] md:top-[14px] h-[3px] sm:h-[4px] bg-[#161513] shadow-[0_3px_10px_rgba(0,0,0,0.18)] z-10 pointer-events-none"
          />

          {/* Draggable Horizontal Rack */}
          <div
            ref={railScrollRef}
            onMouseDown={handleRailMouseDown}
            onMouseMove={handleRailMouseMove}
            onMouseUp={handleRailMouseUp}
            onMouseLeave={handleRailMouseUp}
            onScroll={() => triggerSway(6)}
            className="relative z-20 flex items-start gap-1.5 sm:gap-2 md:gap-3 overflow-x-auto no-scrollbar px-3.5 sm:px-6 md:px-10 pt-0 pb-6 md:pb-10 select-none"
          >
            {items.map((item, idx) => (
              <motion.button
                key={item.id}
                data-cursor="VIEW"
                onClick={() => handleTakeDown(item)}
                initial={{ opacity: 0, y: -22, rotate: idx % 2 === 0 ? -5.5 : 4.5 }}
                whileInView={{ opacity: 1, y: 0, rotate: swayAngle * (1 + (idx % 3) * 0.12) }}
                viewport={{ once: true, amount: 0.15 }}
                animate={{ rotate: swayAngle * (1 + (idx % 3) * 0.12) }}
                whileHover={{
                  y: 5,
                  rotate: idx % 2 === 0 ? 2.2 : -2.2,
                  transition: { type: 'spring', stiffness: 260, damping: 14 },
                }}
                transition={{
                  opacity: { duration: 0.55, delay: Math.min(idx, 6) * 0.06, ease: LUXURY_EASE },
                  y: { duration: 0.65, delay: Math.min(idx, 6) * 0.06, ease: LUXURY_EASE },
                  rotate: { type: 'spring', stiffness: 120, damping: 12, mass: 0.9 },
                }}
                className="hanger-pivot group relative flex-shrink-0 w-[136px] sm:w-[195px] md:w-[238px] xl:w-[248px] flex flex-col items-center focus:outline-none"
              >
                <img
                  src={item.railImage}
                  alt={item.name}
                  draggable={false}
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-full h-auto object-contain drop-shadow-[0_14px_18px_rgba(13,12,11,0.13)] transition-all duration-300 group-hover:drop-shadow-[0_26px_34px_rgba(13,12,11,0.22)]"
                />
                <div className="mt-1.5 sm:mt-2 text-center px-1">
                  <p className="text-[11px] sm:text-[12px] font-semibold text-[#0D0C0B] leading-tight line-clamp-2">
                    {item.name}
                  </p>
                  <p className="font-micro text-[9px] sm:text-[10px] text-[#433F3A] mt-0.5">
                    {formatPrice(item.priceGHS, currency)}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* DESKTOP IN-PLACE "TAKEN DOWN" FOCUS VIEW (lg+) — 3-VIEW FAINTED-FLANK CAROUSEL */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              key={selectedItem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.36, ease: LUXURY_EASE }}
              className="hidden lg:flex absolute inset-0 z-30 items-center justify-center px-5 md:px-10"
            >
              <div className="max-w-[1280px] w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* LEFT (7 cols): 3-View Spatial Drag Carousel (Center Sharp + Flanking Views Fainted!) */}
                <div className="lg:col-span-7 flex flex-col items-center">
                  <div
                    data-cursor="SLIDE"
                    onPointerDown={handleFocusPointerDown}
                    onPointerMove={handleFocusPointerMove}
                    onPointerUp={handleFocusPointerUp}
                    onPointerCancel={handleFocusPointerUp}
                    className="relative w-full h-[360px] sm:h-[430px] md:h-[490px] flex items-center justify-center select-none touch-pan-y overflow-hidden"
                  >
                    {focusSlides.map((slide, idx) => {
                      let offset = idx - focusScrub;
                      while (offset > 1.5) offset -= 3;
                      while (offset < -1.5) offset += 3;

                      const absOff = Math.abs(offset);
                      const isCenter = absOff < 0.45;
                      const translateX = offset * 210;
                      const scale = Math.max(0.66, 1 - absOff * 0.28);
                      const opacity = isCenter ? 1 : Math.max(0.28, 0.44 - absOff * 0.08);
                      const blurPx = isCenter ? 0 : 1.4;
                      const zIndex = Math.round(30 - absOff * 10);

                      return (
                        <div
                          key={slide.id}
                          onClick={() => {
                            if (!focusDragRef.current.moved && !isCenter) {
                              jumpFocusView(idx);
                            }
                          }}
                          style={{
                            transform: `translate3d(${translateX}px, ${absOff * 14}px, 0) scale(${scale})`,
                            opacity,
                            zIndex,
                            filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                            willChange: 'transform, opacity, filter',
                          }}
                          className={`absolute flex flex-col items-center justify-center transition-shadow ${
                            slide.isCutout
                              ? 'w-[260px] sm:w-[320px] md:w-[360px] h-[340px] sm:h-[410px] md:h-[465px]'
                              : 'w-[230px] sm:w-[285px] md:w-[325px] h-[320px] sm:h-[395px] md:h-[445px] overflow-hidden bg-[#1A1816] shadow-[0_24px_50px_rgba(13,12,11,0.22)]'
                          }`}
                        >
                          {slide.id === 'hanger' && isCenter && detaching ? (
                            <motion.img
                              src={slide.src}
                              alt=""
                              nopin="nopin"
                              data-pin-nopin="true"
                              animate={{ rotate: [0, -8, 6, -3, 1.5, 0] }}
                              transition={{ duration: 1.05, ease: 'easeOut' }}
                              style={{
                                clipPath: 'inset(0 0 76% 0)',
                                transformOrigin: '50% 4%',
                              }}
                              className="max-h-full w-auto object-contain opacity-90"
                            />
                          ) : (
                            <img
                              ref={isCenter ? focusImgRef : undefined}
                              src={slide.src}
                              alt={`${selectedItem.name} — ${slide.label}`}
                              draggable={false}
                              nopin="nopin"
                              data-pin-nopin="true"
                              className={
                                slide.isCutout
                                  ? 'max-h-full w-auto object-contain drop-shadow-[0_26px_42px_rgba(13,12,11,0.20)]'
                                  : `w-full h-full object-cover ${
                                      slide.macroZoom ? 'scale-[1.85] object-center' : ''
                                    }`
                              }
                            />
                          )}

                          {/* Subtle Floating View Label on Flanking Fainted Previews */}
                          {!isCenter && (
                            <span className="absolute bottom-2.5 bg-[#0D0C0B]/80 text-white px-2.5 py-0.5 font-micro text-[8.5px]">
                              {slide.label}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Minimal Hairline Progress Indicator (Slide / Drag Hint — No Heavy Buttons!) */}
                  <div className="mt-3 flex items-center gap-4">
                    <button
                      onClick={() =>
                        (focusTargetRef.current = Math.round(focusTargetRef.current) - 1)
                      }
                      aria-label="Previous angle"
                      className="font-micro text-[11px] text-[#0D0C0B] hover:text-[#B92828] px-1 cursor-pointer"
                    >
                      ←
                    </button>
                    <div className="flex items-center gap-2">
                      {focusSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          onClick={() => jumpFocusView(idx)}
                          className="py-1.5 flex items-center gap-1.5 cursor-pointer group"
                        >
                          <span
                            className={`block h-[2px] transition-all ${
                              idx === activeViewIdx
                                ? 'w-7 bg-[#0D0C0B]'
                                : 'w-3 bg-[#0D0C0B]/30 group-hover:bg-[#0D0C0B]/70'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="font-micro text-[10px] text-[#0D0C0B] font-bold min-w-[96px]">
                      {focusSlides[activeViewIdx]?.label}
                    </span>
                    <button
                      onClick={() =>
                        (focusTargetRef.current = Math.round(focusTargetRef.current) + 1)
                      }
                      aria-label="Next angle"
                      className="font-micro text-[11px] text-[#0D0C0B] hover:text-[#B92828] px-1 cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>

                {/* RIGHT (5 cols): High-Contrast Product Dossier */}
                <div className="lg:col-span-5 bg-[#F2EFEA]/96 backdrop-blur-md p-6 md:p-8 border border-[#0D0C0B]/20 shadow-lg">
                  <p className="font-micro text-[10px] text-[#433F3A]">{selectedItem.collection}</p>
                  <h3 className="font-grotesque text-3xl md:text-4xl font-bold text-[#0D0C0B] mt-1 leading-[1.04]">
                    {selectedItem.name}
                  </h3>
                  <p className="font-micro text-[10px] text-[#433F3A] mt-2">
                    {selectedItem.subtitle}
                  </p>

                  <p className="font-micro text-xl font-bold text-[#0D0C0B] mt-4">
                    {formatPrice(selectedItem.priceGHS, currency)}
                  </p>

                  <p className="mt-3 text-[13.5px] text-[#2F2C28] leading-relaxed">
                    {selectedItem.description}
                  </p>
                  <p className="mt-2 font-micro text-[10px] text-[#433F3A]">
                    FABRIC: {selectedItem.fabric}
                  </p>

                  {/* Size Selector */}
                  <div className="mt-5 pt-4 border-t border-[#0D0C0B]/15">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-micro text-[10px] text-[#0D0C0B]">SELECT SIZE</span>
                      <button
                        onClick={onOpenSizeGuide}
                        className="font-micro text-[10px] text-[#0D0C0B] underline underline-offset-4 hover:text-[#B92828] cursor-pointer"
                      >
                        SIZE GUIDE
                      </button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {[...selectedItem.sizes, 'CUSTOM'].map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSize(sz)}
                          className={`min-w-[44px] h-10 px-3 font-micro text-[11px] border transition-colors cursor-pointer ${
                            selectedSize === sz
                              ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                              : 'bg-white border-[#0D0C0B]/40 text-[#0D0C0B] hover:border-[#0D0C0B]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dual CTAs */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <button
                      onClick={handleAddSelected}
                      className={`h-12 font-micro text-[11px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                        addedFlash
                          ? 'bg-[#B92828] text-white'
                          : 'bg-[#0D0C0B] text-white hover:bg-[#B92828]'
                      }`}
                    >
                      {addedFlash ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>ADDED TO BAG</span>
                        </>
                      ) : (
                        <span>ADD TO BAG</span>
                      )}
                    </button>

                    <button
                      onClick={() => setSelectedItem(null)}
                      className="h-12 border-2 border-[#0D0C0B] text-[#0D0C0B] font-micro text-[11px] font-bold hover:bg-[#0D0C0B] hover:text-white transition-colors cursor-pointer"
                    >
                      BACK TO RAIL
                    </button>
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      `Hello Mz-Khandies Kollection! I'd like to inquire about "${selectedItem.name}" (Size: ${selectedSize}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block font-micro text-[10px] text-[#0D0C0B] underline underline-offset-4 hover:text-[#B92828] transition-colors"
                  >
                    NEED A CUSTOM FIT? MESSAGE US ON WHATSAPP →
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MOBILE NATIVE SLIDE-UP PRODUCT SHEET (< lg) — 3-VIEW SWIPE CAROUSEL + THUMB DOCK */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              key={`mobile-${selectedItem.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="lg:hidden fixed inset-0 z-[72] bg-black/60 backdrop-blur-xs flex items-end"
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.04, bottom: 0.45 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 100 || info.velocity.y > 420) {
                    setSelectedItem(null);
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-[92dvh] bg-[#F2EFEA] text-[#0D0C0B] rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
              >
                {/* Sheet Grab Handle & Compact Header */}
                <div className="pt-2.5 pb-2 px-5 flex flex-col border-b border-[#0D0C0B]/12">
                  <div className="w-10 h-1 rounded-full bg-[#0D0C0B]/25 mx-auto mb-2" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-micro text-[9.5px] text-[#433F3A] truncate">
                      {selectedItem.collection}
                    </span>
                    <button
                      onClick={() => {
                        showroomSound.playTick();
                        setSelectedItem(null);
                      }}
                      aria-label="Return to rail"
                      className="w-8 h-8 rounded-full border border-[#0D0C0B]/25 bg-white flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Body: 3-View Fainted-Flank Carousel + Product Story */}
                <div
                  data-lenis-prevent
                  data-lenis-prevent-wheel
                  data-lenis-prevent-touch
                  className="flex-1 overflow-y-auto overscroll-contain"
                >
                  {/* 3-View Spatial Touch-Swipe Carousel (Tuned for Mobile Width!) */}
                  <div className="pt-3 pb-2 bg-[#ECE8E0]">
                    <div
                      onPointerDown={handleFocusPointerDown}
                      onPointerMove={handleFocusPointerMove}
                      onPointerUp={handleFocusPointerUp}
                      onPointerCancel={handleFocusPointerUp}
                      className="relative w-full h-[285px] sm:h-[340px] flex items-center justify-center select-none touch-pan-y overflow-hidden"
                    >
                      {focusSlides.map((slide, idx) => {
                        let offset = idx - focusScrub;
                        while (offset > 1.5) offset -= 3;
                        while (offset < -1.5) offset += 3;

                        const absOff = Math.abs(offset);
                        const isCenter = absOff < 0.45;
                        const translateX = offset * 155;
                        const scale = Math.max(0.68, 1 - absOff * 0.26);
                        const opacity = isCenter ? 1 : Math.max(0.3, 0.45 - absOff * 0.08);
                        const blurPx = isCenter ? 0 : 1.2;
                        const zIndex = Math.round(30 - absOff * 10);

                        return (
                          <div
                            key={slide.id}
                            onClick={() => {
                              if (!focusDragRef.current.moved && !isCenter) {
                                jumpFocusView(idx);
                              }
                            }}
                            style={{
                              transform: `translate3d(${translateX}px, ${absOff * 10}px, 0) scale(${scale})`,
                              opacity,
                              zIndex,
                              filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
                              willChange: 'transform, opacity, filter',
                            }}
                            className={`absolute flex flex-col items-center justify-center ${
                              slide.isCutout
                                ? 'w-[200px] sm:w-[250px] h-[265px] sm:h-[320px]'
                                : 'w-[180px] sm:w-[225px] h-[250px] sm:h-[305px] overflow-hidden rounded-xl bg-[#1A1816] shadow-lg'
                            }`}
                          >
                            {slide.id === 'hanger' && isCenter && detaching ? (
                              <motion.img
                                src={slide.src}
                                alt=""
                                nopin="nopin"
                                data-pin-nopin="true"
                                animate={{ rotate: [0, -8, 6, -3, 1.5, 0] }}
                                transition={{ duration: 1.05, ease: 'easeOut' }}
                                style={{
                                  clipPath: 'inset(0 0 76% 0)',
                                  transformOrigin: '50% 4%',
                                }}
                                className="max-h-full w-auto object-contain opacity-90"
                              />
                            ) : (
                              <img
                                ref={isCenter ? focusImgRef : undefined}
                                src={slide.src}
                                alt={`${selectedItem.name} — ${slide.label}`}
                                draggable={false}
                                nopin="nopin"
                                data-pin-nopin="true"
                                className={
                                  slide.isCutout
                                    ? 'max-h-full w-auto object-contain drop-shadow-[0_20px_28px_rgba(13,12,11,0.18)]'
                                    : `w-full h-full object-cover ${
                                        slide.macroZoom ? 'scale-[1.85] object-center' : ''
                                      }`
                                }
                              />
                            )}

                            {!isCenter && (
                              <span className="absolute bottom-2 bg-[#0D0C0B]/80 text-white px-2 py-0.5 rounded-full font-micro text-[8px]">
                                {slide.label.replace(/^0\d\s+/, '')}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Minimal Swipe Progress Dots */}
                    <div className="mt-1.5 pb-1 flex items-center justify-center gap-3">
                      <div className="flex items-center gap-1.5">
                        {focusSlides.map((slide, idx) => (
                          <button
                            key={slide.id}
                            onClick={() => jumpFocusView(idx)}
                            className="py-1"
                            aria-label={slide.label}
                          >
                            <span
                              className={`block h-[2.5px] rounded-full transition-all ${
                                idx === activeViewIdx
                                  ? 'w-7 bg-[#0D0C0B]'
                                  : 'w-2.5 bg-[#0D0C0B]/25'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="font-micro text-[9.5px] text-[#0D0C0B] font-bold">
                        {focusSlides[activeViewIdx]?.label} · SLIDE FOR MORE VIEWS
                      </span>
                    </div>
                  </div>

                  {/* Product Dossier Details */}
                  <div className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-grotesque text-2xl font-bold text-[#0D0C0B] leading-tight">
                          {selectedItem.name}
                        </h3>
                        <p className="font-micro text-[9.5px] text-[#433F3A] mt-1">
                          {selectedItem.subtitle}
                        </p>
                      </div>
                      <p className="font-micro text-lg font-bold text-[#0D0C0B] whitespace-nowrap">
                        {formatPrice(selectedItem.priceGHS, currency)}
                      </p>
                    </div>

                    <p className="mt-3 text-[13px] text-[#2F2C28] leading-relaxed">
                      {selectedItem.description}
                    </p>
                    <p className="mt-2 font-micro text-[9.5px] text-[#433F3A]">
                      FABRIC: {selectedItem.fabric}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#0D0C0B]/12 flex items-center justify-between gap-3 flex-wrap">
                      <button
                        onClick={onOpenSizeGuide}
                        className="font-micro text-[9.5px] font-bold text-[#0D0C0B] underline underline-offset-4"
                      >
                        SIZE GUIDE
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello Mz-Khandies Kollection! I'd like to ask about "${selectedItem.name}" (Size: ${selectedSize}).`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="font-micro text-[9.5px] font-bold text-[#B92828]"
                      >
                        CUSTOM FIT ON WHATSAPP →
                      </a>
                    </div>
                  </div>
                </div>

                {/* Sticky Thumb-Zone Size Pills + ADD TO BAG Dock */}
                <div className="px-5 pt-3 pb-safe border-t border-[#0D0C0B]/15 bg-[#F2EFEA] shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
                  <div className="flex items-center gap-1.5 mb-2.5 overflow-x-auto no-scrollbar">
                    {[...selectedItem.sizes, 'CUSTOM'].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        className={`flex-1 min-w-[46px] h-9 px-2.5 rounded-xl font-micro text-[10px] border transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                            : 'bg-white border-[#0D0C0B]/30 text-[#0D0C0B]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddSelected}
                    className={`w-full h-12 rounded-2xl font-micro text-[11px] font-bold transition-colors flex items-center justify-center gap-2 ${
                      addedFlash ? 'bg-[#B92828] text-white' : 'bg-[#0D0C0B] text-white'
                    }`}
                  >
                    {addedFlash ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>ADDED TO BAG</span>
                      </>
                    ) : (
                      <span>
                        ADD TO BAG · {formatPrice(selectedItem.priceGHS, currency)}
                      </span>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom MANTO-Style Massive Tight-Tracked Bold Swiss Display Title */}
      <div className="max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 z-20">
        <MaskedHeading>
          <h2 className="font-grotesque text-[46px] sm:text-[84px] md:text-[118px] font-bold leading-[0.86] text-[#0D0C0B] select-none">
            The Rail
          </h2>
        </MaskedHeading>

        <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#3A3631] sm:text-right leading-relaxed max-w-[300px]">
          TAP ANY OUTFIT TO VIEW UP CLOSE · SLIDE TO BROWSE.
        </p>
      </div>
    </section>
  );
}
