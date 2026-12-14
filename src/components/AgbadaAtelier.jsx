import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Grid2X2, X, ZoomIn, Check } from 'lucide-react';
import { AGBADA_ITEMS, formatPrice } from '../data/showroomData';
import { showroomSound } from '../utils/soundEngine';
import { MaskedHeading, EditorialRise, LUXURY_EASE } from './ShowroomReveal';

/**
 * ROOM 03 — Pure Obsidian 3D Couture Vault (11 Bespoke Agbadas)
 * Dedicated exclusively to ceremonial chrome-mannequin Agbadas with Adaptive Ambient Vault Lighting,
 * Front / 3/4 Side angle toggle where available, and live 2.4x Embroidery Zoom Loupe.
 */
export default function AgbadaAtelier({ currency = 'GHS', onAddToBag, onRequestBespoke, onLockScroll }) {
  const items = AGBADA_ITEMS;
  const total = items.length;

  const [scrub, setScrub] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [showSideAngle, setShowSideAngle] = useState(false);
  const [showArchiveGrid, setShowArchiveGrid] = useState(false);
  const [mobileZoomOpen, setMobileZoomOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(2);
  const [zoomPan, setZoomPan] = useState({ x: 0, y: 0 });
  const [isMobileWidth, setIsMobileWidth] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [addedFlash, setAddedFlash] = useState(false);
  const [loupe, setLoupe] = useState({ visible: false, x: 0, y: 0, bgX: 50, bgY: 50 });

  const targetScrubRef = useRef(0);
  const currentScrubRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startScrub: 0, moved: false });
  const panDragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const lastIdxRef = useRef(0);
  const centerCardRef = useRef(null);

  useEffect(() => {
    const updateWidth = () => setIsMobileWidth(window.innerWidth < 640);
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (!showArchiveGrid && !mobileZoomOpen) return;
    onLockScroll?.(true);
    return () => onLockScroll?.(false);
  }, [showArchiveGrid, mobileZoomOpen, onLockScroll]);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetScrubRef.current - currentScrubRef.current;
      const step = diff * 0.13;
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

  const activeIdx = ((Math.round(scrub) % total) + total) % total;
  const activePiece = items[activeIdx] || items[0];

  useEffect(() => {
    if (activeIdx !== lastIdxRef.current) {
      lastIdxRef.current = activeIdx;
      setShowSideAngle(false);
      setLoupe((l) => ({ ...l, visible: false }));
      showroomSound.playTick();
    }
  }, [activeIdx]);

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

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startScrub: targetScrubRef.current,
      moved: false,
      axis: null,
    };
    setLoupe((l) => ({ ...l, visible: false }));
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
        dragRef.current.active = false;
        return;
      }
      if (Math.abs(dx) > 8) dragRef.current.axis = 'x';
      else return;
    }
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    targetScrubRef.current = dragRef.current.startScrub - dx / (isMobileWidth ? 200 : 300);
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    targetScrubRef.current = Math.round(targetScrubRef.current);
  };

  const handleCenterLoupeMove = (e) => {
    if (dragRef.current.active) return;
    const rect = centerCardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLoupe({
      visible: true,
      x,
      y,
      bgX: (x / rect.width) * 100,
      bgY: (y / rect.height) * 100,
    });
  };

  const handleAddActiveAgbada = () => {
    const rect = centerCardRef.current ? centerCardRef.current.getBoundingClientRect() : null;
    onAddToBag?.(
      {
        id: activePiece.id,
        name: activePiece.name,
        category: 'Agbada Collection',
        priceGHS: activePiece.priceGHS,
        size: selectedSize,
        image: activePiece.image,
      },
      rect
    );
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1500);
  };

  const motionBlurPx = Math.min(3.8, Math.abs(velocity) * 22);
  const activeDisplayImage =
    showSideAngle && activePiece.sideImage ? activePiece.sideImage : activePiece.image;

  return (
    <section
      id="atelier"
      className="relative w-full md:min-h-screen bg-[#0B0A09] text-[#F4F1EB] pt-14 pb-8 md:pt-22 md:pb-10 overflow-hidden flex flex-col justify-between"
    >
      {/* ADAPTIVE AMBIENT VAULT LIGHTING */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeDisplayImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.34 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            style={{
              backgroundImage: `url(${activeDisplayImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            className="absolute inset-0 scale-125 blur-[110px] saturate-125"
          />
        </AnimatePresence>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 50% 48%, rgba(11,10,9,0.22) 0%, rgba(11,10,9,0.78) 65%, #0B0A09 100%)',
          }}
        />
      </div>

      {/* TOP BAR: Pure Agbada Title + ALL 11 Visual Archive */}
      <div className="relative z-20 max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#D2CCC2]">
            CUSTOM MADE IN ACCRA · 11 SIGNATURE DESIGNS
          </p>
          <MaskedHeading>
            <h2 className="font-grotesque text-3xl sm:text-5xl md:text-6xl font-bold leading-[0.94] text-white mt-1">
              Agbada Collection
            </h2>
          </MaskedHeading>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <a
            href="#kaftans"
            className="h-8 sm:h-10 px-3 sm:px-4 border border-white/40 text-[#E5E0D8] hover:border-white hover:text-white transition-colors font-micro text-[9px] sm:text-[10px] font-bold inline-flex items-center"
          >
            SEE KAFTANS ↓
          </a>

          <button
            onClick={() => {
              setShowArchiveGrid((v) => !v);
              showroomSound.playTick();
            }}
            className="h-8 sm:h-10 px-3 sm:px-4 border border-white/60 bg-[#0B0A09]/70 backdrop-blur-sm text-white hover:bg-white hover:text-[#0B0A09] transition-colors font-micro text-[9.5px] sm:text-[10.5px] font-bold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer"
          >
            {showArchiveGrid ? <X className="w-3.5 h-3.5" /> : <Grid2X2 className="w-3.5 h-3.5" />}
            <span>VIEW ALL {total}</span>
          </button>
        </div>
      </div>

      {/* CENTER STAGE: FULL-WIDTH 3D PERSPECTIVE MANNEQUIN CORRIDOR — Cinematic Vault Bloom on Scroll */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.85, ease: LUXURY_EASE }}
        className="relative z-20 w-full flex-1 flex items-center justify-center my-4"
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ perspective: '1450px' }}
          className="relative w-full h-[340px] sm:h-[500px] lg:h-[570px] flex items-center justify-center select-none touch-pan-y overflow-hidden"
        >
          {items.map((piece, idx) => {
            let offset = idx - scrub;
            if (total > 2) {
              while (offset > total / 2) offset -= total;
              while (offset < -total / 2) offset += total;
            } else {
              // Clean 2-piece side-by-side placement for Kaftans
              offset = idx - (activeIdx % total);
            }

            const absOff = Math.abs(offset);
            if (absOff > 2.45) return null;

            const isCenter = absOff < 0.42;
            const translateX = offset * (total === 2 ? 390 : isMobileWidth ? 162 : 340);
            const translateZ = -absOff * 160;
            const rotateY = -offset * 16;
            const scale = Math.max(0.62, 1 - absOff * 0.16);
            const opacity = Math.max(0.22, 1 - absOff * 0.3);
            const zIndex = Math.round(40 - absOff * 10);
            const blurVal = (absOff > 1.2 ? (absOff - 1.2) * 1.4 : 0) + motionBlurPx;
            const cardImg = isCenter && showSideAngle && piece.sideImage ? piece.sideImage : piece.image;

            return (
              <div
                key={piece.id}
                ref={isCenter ? centerCardRef : undefined}
                data-cursor={isCenter ? 'ZOOM' : 'SLIDE'}
                onMouseMove={isCenter ? handleCenterLoupeMove : undefined}
                onMouseLeave={
                  isCenter ? () => setLoupe((l) => ({ ...l, visible: false })) : undefined
                }
                onClick={() => {
                  if (dragRef.current.moved) return;
                  if (!isCenter) {
                    jumpToIndex(idx);
                  } else if (isMobileWidth) {
                    setZoomLevel(2);
                    setZoomPan({ x: 0, y: 0 });
                    setMobileZoomOpen(true);
                  }
                }}
                style={{
                  transform: `translate3d(${translateX}px, ${absOff * 12}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  filter: blurVal > 0.15 ? `blur(${blurVal.toFixed(2)}px)` : 'none',
                  willChange: 'transform, opacity, filter',
                }}
                className={`absolute w-[56vw] max-w-[225px] sm:w-[340px] sm:max-w-none md:w-[385px] lg:w-[410px] aspect-[4/5] overflow-hidden bg-[#141312] transition-shadow duration-500 ${
                  isCenter
                    ? 'shadow-[0_36px_90px_rgba(0,0,0,0.85)] ring-1 ring-white/25'
                    : 'shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/10 hover:ring-white/35'
                }`}
              >
                <img
                  src={cardImg}
                  alt={piece.name}
                  draggable={false}
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-full h-full object-cover"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

                <div className="pointer-events-none absolute top-3.5 left-3.5 bg-black/70 backdrop-blur-sm border border-white/25 px-2.5 py-1 font-micro text-[10px] text-white">
                  NO. {piece.code}
                </div>

                {/* Optional Front / 3/4 Side View Switch for Multi-Angle Agbada */}
                {isCenter && piece.sideImage && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSideAngle((s) => !s);
                      showroomSound.playTick();
                    }}
                    className="absolute top-3.5 right-3.5 z-50 bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white transition-colors px-2.5 py-1 font-micro text-[9.5px] font-bold cursor-pointer"
                  >
                    {showSideAngle ? 'FRONT VIEW' : '3/4 SIDE VIEW'}
                  </button>
                )}

                {!isCenter && (
                  <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5">
                    <p className="font-grotesque text-sm font-semibold text-white/95 truncate">
                      {piece.name}
                    </p>
                  </div>
                )}

                {/* Mobile Tap-to-Zoom Embroidery Pill (since touch devices have no hover loupe) */}
                {isCenter && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomLevel(2);
                      setZoomPan({ x: 0, y: 0 });
                      setMobileZoomOpen(true);
                      showroomSound.playTick();
                    }}
                    className="md:hidden absolute bottom-3.5 right-3.5 z-40 bg-black/75 backdrop-blur-md border border-white/35 text-white px-3 py-1.5 rounded-full font-micro text-[9px] font-bold inline-flex items-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>ZOOM IN</span>
                  </button>
                )}

                {isCenter && loupe.visible && (
                  <div
                    style={{
                      left: loupe.x - 86,
                      top: loupe.y - 86,
                      width: 172,
                      height: 172,
                      backgroundImage: `url(${cardImg})`,
                      backgroundSize: '240%',
                      backgroundPosition: `${loupe.bgX}% ${loupe.bgY}%`,
                    }}
                    className="hidden md:block pointer-events-none absolute z-40 rounded-full border-2 border-white shadow-[0_18px_48px_rgba(0,0,0,0.9)]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* High-Contrast Outer Vault Glide Buttons */}
        <button
          onClick={() => (targetScrubRef.current = Math.round(targetScrubRef.current) - 1)}
          aria-label="Previous piece"
          className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 bg-[#0B0A09]/85 border border-white/60 text-white flex items-center justify-center hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => (targetScrubRef.current = Math.round(targetScrubRef.current) + 1)}
          aria-label="Next piece"
          className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 bg-[#0B0A09]/85 border border-white/60 text-white flex items-center justify-center hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </motion.div>

      {/* BOTTOM FLOATING MUSEUM PLACARD — Price, Size Selector, Direct ADD TO BAG + Custom Order */}
      <EditorialRise className="relative z-20 max-w-[1520px] w-full mx-auto px-3.5 sm:px-5 md:px-10 pt-5 border-t border-white/20 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-micro text-[11px] font-bold text-[#FF5A5A]">
              NO. {activePiece.code} / {String(total).padStart(2, '0')}
            </span>
            <span className="font-micro text-[10.5px] text-[#D2CCC2]">{activePiece.palette}</span>
            <span className="font-micro text-[11.5px] font-bold text-white">
              {formatPrice(activePiece.priceGHS, currency)}
            </span>
          </div>
          <h3 className="font-grotesque text-2xl sm:text-3xl font-bold text-white mt-1 leading-tight">
            {activePiece.name}
          </h3>
          <p className="text-[13px] text-[#D2CCC2] mt-1 line-clamp-2">{activePiece.story}</p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            {items.map((piece, idx) => (
              <button
                key={piece.id}
                onClick={() => jumpToIndex(idx)}
                title={`${piece.code} — ${piece.name}`}
                aria-label={`Jump to ${piece.name}`}
                className="flex-1 py-2 group cursor-pointer"
              >
                <span
                  className={`block h-[3px] transition-all ${
                    idx === activeIdx ? 'bg-white' : 'bg-white/25 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
          {/* Standard Sizes or Custom Fit Selector */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(activePiece.sizes || ['S', 'M', 'L', 'XL', 'CUSTOM']).map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`min-w-[34px] h-8 px-2 font-micro text-[9.5px] border transition-colors cursor-pointer ${
                  selectedSize === sz
                    ? 'bg-white text-[#0B0A09] border-white font-bold'
                    : 'bg-black/40 border-white/35 text-white hover:border-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:justify-end items-stretch sm:items-center gap-2.5">
          <button
            onClick={handleAddActiveAgbada}
            className={`flex-1 sm:flex-initial h-12 px-6 font-micro text-[10.5px] font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
              addedFlash
                ? 'bg-[#B92828] text-white'
                : 'bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white'
            }`}
          >
            {addedFlash ? (
              <>
                <Check className="w-4 h-4" />
                <span>ADDED TO BAG</span>
              </>
            ) : (
              <span>ADD TO BAG · {formatPrice(activePiece.priceGHS, currency)}</span>
            )}
          </button>

          <button
            onClick={() => onRequestBespoke(activePiece)}
            className="h-12 px-4 border border-white/60 text-white hover:bg-white hover:text-[#0B0A09] transition-colors font-micro text-[10px] font-bold cursor-pointer whitespace-nowrap"
          >
            CUSTOM ORDER
          </button>
        </div>
      </EditorialRise>

      {/* MOBILE TOUCH EMBROIDERY ZOOM INSPECTOR MODAL */}
      <AnimatePresence>
        {mobileZoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="fixed inset-0 z-[82] bg-[#080706] text-white flex flex-col"
          >
            {/* Top Bar */}
            <div className="pt-safe px-4 py-3 flex items-center justify-between gap-2 border-b border-white/15 bg-black/80 backdrop-blur-md z-20">
              <div className="min-w-0">
                <p className="font-micro text-[9px] text-[#FF5A5A] font-bold">
                  NO. {activePiece.code} · CLOSE-UP VIEW
                </p>
                <p className="font-grotesque text-base font-bold truncate">{activePiece.name}</p>
              </div>
              <div className="flex items-center gap-2">
                {activePiece.sideImage && (
                  <button
                    onClick={() => {
                      setShowSideAngle((s) => !s);
                      setZoomPan({ x: 0, y: 0 });
                    }}
                    className="h-8 px-2.5 rounded-full border border-white/40 font-micro text-[8.5px] font-bold"
                  >
                    {showSideAngle ? 'FRONT' : '3/4 SIDE'}
                  </button>
                )}
                <button
                  onClick={() => setMobileZoomOpen(false)}
                  aria-label="Close embroidery zoom"
                  className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Touch Pan & Zoom Canvas */}
            <div
              onPointerDown={(e) => {
                panDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  startY: e.clientY,
                  baseX: zoomPan.x,
                  baseY: zoomPan.y,
                };
                e.currentTarget.setPointerCapture?.(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!panDragRef.current.active || zoomLevel <= 1) return;
                const maxOffset = (zoomLevel - 1) * 190;
                const nx = Math.max(
                  -maxOffset,
                  Math.min(maxOffset, panDragRef.current.baseX + (e.clientX - panDragRef.current.startX))
                );
                const ny = Math.max(
                  -maxOffset,
                  Math.min(maxOffset, panDragRef.current.baseY + (e.clientY - panDragRef.current.startY))
                );
                setZoomPan({ x: nx, y: ny });
              }}
              onPointerUp={() => {
                panDragRef.current.active = false;
              }}
              onPointerCancel={() => {
                panDragRef.current.active = false;
              }}
              className="relative flex-1 overflow-hidden flex items-center justify-center touch-none select-none"
            >
              <img
                src={activeDisplayImage}
                alt={activePiece.name}
                draggable={false}
                nopin="nopin"
                data-pin-nopin="true"
                style={{
                  transform: `translate3d(${zoomPan.x}px, ${zoomPan.y}px, 0) scale(${zoomLevel})`,
                  transition: panDragRef.current.active ? 'none' : 'transform 220ms ease-out',
                }}
                className="max-h-full max-w-full object-contain"
              />
              <span className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 bg-black/70 border border-white/20 px-3 py-1 rounded-full font-micro text-[8.5px] text-white/85">
                SLIDE AROUND TO SEE DETAILS · {zoomLevel}×
              </span>
            </div>

            {/* Bottom Zoom Controls + Direct Bespoke Commission */}
            <div className="px-4 pt-3 pb-safe border-t border-white/15 bg-black/90 flex flex-col gap-2.5">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      setZoomLevel(lvl);
                      if (lvl === 1) setZoomPan({ x: 0, y: 0 });
                    }}
                    className={`flex-1 h-9 rounded-xl font-micro text-[10px] font-bold border transition-colors ${
                      zoomLevel === lvl
                        ? 'bg-white text-[#0B0A09] border-white'
                        : 'border-white/30 text-white'
                    }`}
                  >
                    {lvl}× ZOOM
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setMobileZoomOpen(false);
                  onRequestBespoke(activePiece);
                }}
                className="w-full h-12 rounded-2xl bg-white text-[#0B0A09] active:bg-[#B92828] active:text-white font-micro text-[10.5px] font-bold"
              >
                ORDER CUSTOM FIT
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-VISUAL ARCHIVE CONTACT SHEET OVERLAY */}
      <AnimatePresence>
        {showArchiveGrid && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="fixed inset-0 z-[75] bg-[#0B0A09]/96 backdrop-blur-md overflow-y-auto overscroll-contain px-5 md:px-10 py-10"
          >
            <div className="max-w-[1440px] mx-auto">
              <div className="flex items-center justify-between pb-6 border-b border-white/20 mb-8">
                <div>
                  <p className="font-micro text-[10.5px] text-[#D2CCC2]">ALL DESIGNS</p>
                  <h3 className="font-grotesque text-3xl sm:text-4xl font-bold text-white mt-1">
                    Agbada Collection — {total} Designs
                  </h3>
                </div>
                <button
                  onClick={() => setShowArchiveGrid(false)}
                  className="h-10 px-5 border border-white text-white hover:bg-white hover:text-[#0B0A09] transition-colors font-micro text-[10.5px] font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>CLOSE</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {items.map((piece, idx) => (
                  <button
                    key={piece.id}
                    onClick={() => {
                      jumpToIndex(idx);
                      setShowArchiveGrid(false);
                    }}
                    className={`group text-left cursor-pointer border transition-all ${
                      idx === activeIdx
                        ? 'border-white ring-1 ring-white'
                        : 'border-white/15 hover:border-white/60'
                    }`}
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-[#161513]">
                      <img
                        src={piece.image}
                        alt={piece.name}
                        nopin="nopin"
                        data-pin-nopin="true"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 bg-[#12110F]">
                      <p className="font-micro text-[10px] text-[#FF5A5A]">NO. {piece.code}</p>
                      <p className="text-[13px] font-semibold text-white mt-0.5 truncate">
                        {piece.name}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
