import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Pause, Play } from 'lucide-react';
import {
  HEADWEAR_PEDESTAL,
  CAP_EDITORIAL_FEATURE,
  formatPrice,
} from '../data/showroomData';
import { showroomSound } from '../utils/soundEngine';
import { MaskedHeading, EditorialRise } from './ShowroomReveal';

/**
 * 3D Elliptical Auto-Rotating Orbital Cap Carousel
 * All 7 transparent headwear cutouts orbit smoothly around a tilted 3D studio ring,
 * auto-stepping from cap to cap, pausing gracefully on hover, draggable by pointer,
 * and clickable to swing any cap straight to the front spotlight.
 */
export default function HeadwearOrbit({ currency, items: propItems, onAddToBag }) {
  const caps = propItems && propItems.length ? propItems : HEADWEAR_PEDESTAL;
  const total = caps.length;

  const [angle, setAngle] = useState(0); // continuous orbital index float (0 .. total)
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [stageWidth, setStageWidth] = useState(600);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false });
  const frontCapRef = useRef(null);
  const stageRef = useRef(null);
  const lastActiveRef = useRef(0);

  // Measure orbital stage width so all 7 caps stay framed cleanly on 375px phones & 1520px desktops
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w) setStageWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Auto-rotate step every 2.6 seconds when playing and not hovered/dragging
  useEffect(() => {
    if (!autoPlay || isHovered) return;
    const timer = setInterval(() => {
      if (!dragRef.current.active) {
        targetRef.current = Math.round(targetRef.current) + 1;
      }
    }, 2600);
    return () => clearInterval(timer);
  }, [autoPlay, isHovered]);

  // Buttery 60fps spring-lerp orbital physics loop
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.0004) {
        currentRef.current += diff * 0.085;
        setAngle(currentRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeIdx = ((Math.round(angle) % total) + total) % total;
  const activeCap = caps[activeIdx] || caps[0];

  useEffect(() => {
    if (activeIdx !== lastActiveRef.current) {
      lastActiveRef.current = activeIdx;
      showroomSound.playTick();
    }
  }, [activeIdx]);

  const jumpToCap = (targetIdx) => {
    const curMod = ((Math.round(targetRef.current) % total) + total) % total;
    let delta = targetIdx - curMod;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    targetRef.current = Math.round(targetRef.current) + delta;
  };

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: targetRef.current,
      moved: false,
      axis: null,
    };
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
    targetRef.current = dragRef.current.startTarget - dx / 190;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    targetRef.current = Math.round(targetRef.current);
  };

  const handleAddActive = () => {
    const rect = frontCapRef.current ? frontCapRef.current.getBoundingClientRect() : null;
    onAddToBag(
      {
        id: activeCap.id,
        name: activeCap.name,
        category: 'Footprint Headwear',
        priceGHS: activeCap.priceGHS,
        size: 'OS',
        image: activeCap.image,
      },
      rect
    );
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1400);
  };

  return (
    <div className="max-w-[1520px] mx-auto px-3.5 sm:px-5 md:px-10 py-12 md:py-22 border-b border-[#0D0C0B]/15">
      {/* Top Row */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-6">
        <div>
          <p className="font-micro text-[9.5px] sm:text-[11px] text-[#433F3A]">
            SIGNATURE FOOTPRINT CAPS · 07 COLORS
          </p>
          <MaskedHeading>
            <h2 className="font-grotesque text-3xl sm:text-5xl md:text-6xl font-bold text-[#0D0C0B] mt-1 leading-[0.94]">
              Signature Caps &amp; Hats
            </h2>
          </MaskedHeading>
        </div>

        <button
          onClick={() => setAutoPlay((v) => !v)}
          className="h-8 sm:h-9 px-3 sm:px-3.5 border border-[#0D0C0B] bg-[#F2EFEA] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[9px] sm:text-[10px] font-bold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer"
        >
          {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{autoPlay ? 'AUTO-SPIN ON' : 'PAUSED'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
        {/* LEFT (7 cols): 3D ELLIPTICAL AUTO-ROTATING ORBIT STAGE */}
        <EditorialRise className="lg:col-span-7">
          <div
            ref={stageRef}
            data-cursor="SLIDE"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-full h-[245px] sm:h-[420px] flex items-center justify-center select-none touch-pan-y overflow-hidden"
          >
            {/* Subtle Architectural Elliptical Orbit Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[88%] max-w-[600px] h-[155px] rounded-[50%] border border-[#0D0C0B]/15 top-1/2 -translate-y-1/2"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[48%] max-w-[300px] h-[36px] rounded-[50%] bg-[#0D0C0B]/10 blur-xl bottom-10"
            />

            {/* Orbiting Transparent Headwear Cutouts */}
            {caps.map((cap, idx) => {
              const theta = ((idx - angle) / total) * Math.PI * 2;
              const sinT = Math.sin(theta);
              const cosT = Math.cos(theta); // +1 = dead front spotlight, -1 = far rear of orbit

              // Responsive elliptical orbit radii — fits cleanly inside 375px phones & desktop
              const radiusX = Math.min(245, Math.max(115, stageWidth * 0.36));
              const radiusY = Math.min(66, Math.max(42, stageWidth * 0.12));
              const x = sinT * radiusX;
              const y = cosT * radiusY - 12;

              // Depth factor: 0 (far back) -> 1 (front spotlight)
              const depth = (cosT + 1) / 2;
              const scale = 0.44 + depth * 0.64; // 0.44x at back -> 1.08x at front
              const opacity = 0.28 + depth * 0.72;
              const zIndex = Math.round(10 + depth * 30);
              const blurPx = depth < 0.45 ? (0.45 - depth) * 3.5 : 0;
              const isFront = depth > 0.92;

              return (
                <div
                  key={cap.id}
                  onClick={() => {
                    if (!dragRef.current.moved && !isFront) jumpToCap(idx);
                  }}
                  style={{
                    transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
                    opacity,
                    zIndex,
                    filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                    willChange: 'transform, opacity',
                  }}
                  className="absolute w-[122px] sm:w-[225px] flex items-center justify-center"
                >
                  <img
                    ref={isFront ? frontCapRef : undefined}
                    src={cap.image}
                    alt={cap.name}
                    draggable={false}
                    nopin="nopin"
                    data-pin-nopin="true"
                    className={`w-full h-auto object-contain transition-all duration-300 ${
                      isFront
                        ? 'drop-shadow-[0_26px_34px_rgba(13,12,11,0.22)]'
                        : 'drop-shadow-[0_10px_14px_rgba(13,12,11,0.10)]'
                    }`}
                  />
                </div>
              );
            })}

            {/* Subtle Pause / Interaction Hint */}
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-micro text-[9.5px] text-[#433F3A] whitespace-nowrap">
              {isHovered ? 'PAUSED · TAP ANY CAP OR SLIDE TO TURN' : 'SLIDE OR TAP ANY CAP TO VIEW'}
            </div>
          </div>
        </EditorialRise>

        {/* RIGHT (5 cols): Live Synchronized Active Cap Dossier + Companion Hand Shot */}
        <EditorialRise delay={0.1} className="lg:col-span-5 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-8">
              <p className="font-micro text-[10px] text-[#B92828] font-bold">
                0{activeIdx + 1} / 0{total} — {activeCap.shortLabel}
              </p>
              <h3 className="font-grotesque text-2xl sm:text-3xl font-bold text-[#0D0C0B] mt-1 leading-tight">
                {activeCap.name}
              </h3>
              <p className="text-[12.5px] text-[#433F3A] mt-1">{activeCap.style}</p>
              <p className="font-micro text-2xl font-bold text-[#0D0C0B] mt-3">
                {formatPrice(activeCap.priceGHS, currency)}
              </p>
            </div>

            <div className="hidden sm:block sm:col-span-4">
              <div className="aspect-[3/4] overflow-hidden bg-[#161513] shadow-sm">
                <img
                  src={CAP_EDITORIAL_FEATURE}
                  alt="Footprint Cap Studio Editorial"
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Colorway Orbit Dots (Horizontal Thumb-Swipe Rail on Mobile, Wrap on Desktop) */}
          <div className="mt-6 pt-5 border-t border-[#0D0C0B]/20">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap">
              {caps.map((cap, idx) => {
                const selected = idx === activeIdx;
                return (
                  <button
                    key={cap.id}
                    onMouseEnter={() => {
                      setIsHovered(true);
                      jumpToCap(idx);
                    }}
                    onMouseLeave={() => setIsHovered(false)}
                    onClick={() => jumpToCap(idx)}
                    className={`flex-shrink-0 h-9 px-3 rounded-full sm:rounded-none border flex items-center gap-2 font-micro text-[10px] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                        : 'bg-white border-[#0D0C0B]/35 text-[#0D0C0B] hover:border-[#0D0C0B]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/25 flex-shrink-0"
                      style={{ backgroundColor: cap.colorHex }}
                    />
                    <span>{cap.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleAddActive}
              className={`mt-5 w-full h-12 font-micro text-[11px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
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
                <span>ADD {activeCap.shortLabel} TO BAG · {formatPrice(activeCap.priceGHS, currency)}</span>
              )}
            </motion.button>
          </div>
        </EditorialRise>
      </div>
    </div>
  );
}
