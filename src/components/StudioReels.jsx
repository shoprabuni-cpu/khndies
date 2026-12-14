import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Maximize2, X, ChevronUp } from 'lucide-react';
import { STUDIO_REELS, buildWhatsAppUrl } from '../data/showroomData';
import { MaskedHeading, DrawHairline, EditorialRise } from './ShowroomReveal';

/**
 * ROOM 06 — "In Motion" Vertical Studio & Client Reels
 * Desktop: 5-column vertical cinema showcase with 1-tap audio unmute.
 * Mobile: Horizontal peek carousel + Native Full-Screen Vertical Snap-Scroll Reels Player
 * (TikTok/Instagram Reels physics with swipe-up progression & instant shop/WhatsApp CTA).
 */
export default function StudioReels({ reels: propReels, onLockScroll }) {
  const reels = propReels && propReels.length ? propReels : STUDIO_REELS;
  const [unmutedId, setUnmutedId] = useState(null);
  const [fullscreenIdx, setFullscreenIdx] = useState(null);
  const [activeFsIdx, setActiveFsIdx] = useState(0);
  const [fsMuted, setFsMuted] = useState(false);

  const videoRefs = useRef({});
  const fsContainerRef = useRef(null);
  const fsVideoRefs = useRef([]);

  useEffect(() => {
    if (fullscreenIdx === null) return;
    onLockScroll?.(true);
    return () => onLockScroll?.(false);
  }, [fullscreenIdx, onLockScroll]);

  // Scroll straight to the tapped reel when opening full-screen vertical player
  useEffect(() => {
    if (fullscreenIdx === null) return;
    setActiveFsIdx(fullscreenIdx);
    const el = fsContainerRef.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollTo({ top: fullscreenIdx * el.clientHeight, behavior: 'instant' });
      });
    }
  }, [fullscreenIdx]);

  // Track which vertical snap reel is currently active & keep only that one unmuted
  useEffect(() => {
    if (fullscreenIdx === null) return;
    fsVideoRefs.current.forEach((vid, i) => {
      if (!vid) return;
      if (i === activeFsIdx) {
        vid.muted = fsMuted;
        vid.play().catch(() => {});
      } else {
        vid.muted = true;
      }
    });
  }, [fullscreenIdx, activeFsIdx, fsMuted]);

  const toggleReelAudio = (id) => {
    const next = unmutedId === id ? null : id;
    setUnmutedId(next);
    Object.entries(videoRefs.current).forEach(([vidId, el]) => {
      if (!el) return;
      el.muted = vidId !== next;
      if (vidId === next) el.play().catch(() => {});
    });
  };

  const openFullscreenReel = (idx) => {
    // Mute inline cards so audio doesn't double up
    setUnmutedId(null);
    Object.values(videoRefs.current).forEach((el) => {
      if (el) el.muted = true;
    });
    setFsMuted(false);
    setFullscreenIdx(idx);
  };

  const handleFsScroll = () => {
    const el = fsContainerRef.current;
    if (!el || !el.clientHeight) return;
    const snapped = Math.round(el.scrollTop / el.clientHeight);
    if (snapped !== activeFsIdx && snapped >= 0 && snapped < reels.length) {
      setActiveFsIdx(snapped);
    }
  };

  return (
    <section
      id="reels"
      className="w-full bg-[#EFECE7] text-[#0D0C0B] py-12 md:py-22 border-t border-[#0D0C0B]/15"
    >
      <div className="max-w-[1520px] mx-auto px-3.5 sm:px-5 md:px-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 pb-4 sm:pb-6">
          <div>
            <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
              REAL CLIENTS · IN THE STUDIO · RED CARPET
            </p>
            <MaskedHeading>
              <h2 className="font-grotesque text-3xl sm:text-5xl md:text-6xl font-bold leading-[0.94] text-[#0D0C0B] mt-1">
                In Motion
              </h2>
            </MaskedHeading>
          </div>
          <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
            <span className="hidden sm:inline">
              {String(reels.length).padStart(2, '0')} SHORT VIDEOS · TAP SPEAKER FOR SOUND
            </span>
            <span className="sm:hidden">
              {String(reels.length).padStart(2, '0')} SHORT VIDEOS · TAP ANY TO WATCH FULL SCREEN
            </span>
          </p>
        </div>
        <DrawHairline />

        {/* Vertical 9:16 Cinema Cards — 2-Col Live Grid on Mobile, 5-Col Cinema Wall on Desktop */}
        <div className="mt-6 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
          {reels.map((reel, idx) => {
            const isAudible = unmutedId === reel.id;
            const isOddLast = reels.length % 2 === 1 && idx === reels.length - 1;
            return (
              <EditorialRise
                key={reel.id}
                delay={idx * 0.07}
                className={`flex flex-col justify-between ${
                  isOddLast ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <div
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.innerWidth < 768) {
                      openFullscreenReel(idx);
                    }
                  }}
                  className={`relative bg-[#141312] overflow-hidden shadow-md group cursor-pointer sm:cursor-default ${
                    isOddLast
                      ? 'aspect-[16/10] sm:aspect-[9/16]'
                      : 'aspect-[9/16]'
                  }`}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[reel.id] = el;
                    }}
                    src={reel.video}
                    autoPlay
                    loop
                    muted={!isAudible}
                    playsInline
                    className="w-full h-full object-cover"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

                  {/* Top Tag + Audio / Fullscreen Controls */}
                  <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5">
                    <span className="bg-black/75 text-white px-2 sm:px-2.5 py-0.5 sm:py-1 font-micro text-[8px] sm:text-[9px] font-bold truncate">
                      {reel.tag}
                    </span>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openFullscreenReel(idx);
                        }}
                        aria-label="Open full-screen reel player"
                        className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center border bg-black/70 border-white/50 text-white hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleReelAudio(reel.id);
                        }}
                        aria-label={isAudible ? 'Mute reel' : 'Unmute reel'}
                        className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center border transition-colors cursor-pointer ${
                          isAudible
                            ? 'bg-[#B92828] border-[#B92828] text-white'
                            : 'bg-black/70 border-white/50 text-white hover:bg-white hover:text-[#0B0A09]'
                        }`}
                      >
                        {isAudible ? (
                          <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        ) : (
                          <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Reel Title */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 text-white">
                    <h3 className="font-grotesque text-[13px] sm:text-base font-bold leading-snug line-clamp-2">
                      {reel.title}
                    </h3>
                    <p className="hidden sm:block text-[11.5px] text-white/85 mt-1 line-clamp-2 leading-snug">
                      {reel.caption}
                    </p>
                  </div>
                </div>

                {/* Direct Action Footer */}
                <div className="mt-2 sm:mt-2.5">
                  {reel.whatsappText ? (
                    <a
                      href={buildWhatsAppUrl(reel.whatsappText)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-8 sm:h-9 border border-[#0D0C0B] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[8.5px] sm:text-[9.5px] font-bold flex items-center justify-center px-2 text-center"
                    >
                      {reel.ctaLabel} →
                    </a>
                  ) : (
                    <a
                      href={reel.ctaHref}
                      className="w-full h-8 sm:h-9 border border-[#0D0C0B] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[8.5px] sm:text-[9.5px] font-bold flex items-center justify-center px-2 text-center"
                    >
                      {reel.ctaLabel} →
                    </a>
                  )}
                </div>
              </EditorialRise>
            );
          })}
        </div>
      </div>

      {/* NATIVE FULL-SCREEN VERTICAL SNAP-SCROLL REELS PLAYER (TikTok / IG Reels Feel) */}
      <AnimatePresence>
        {fullscreenIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-black text-white"
          >
            {/* Fixed Top Chrome */}
            <div className="fixed top-0 left-0 right-0 z-30 pt-safe px-4 py-3 flex items-center justify-between pointer-events-none">
              <span className="pointer-events-auto bg-black/60 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full font-micro text-[9.5px] font-bold">
                IN MOTION · {String(activeFsIdx + 1).padStart(2, '0')} /{' '}
                {String(reels.length).padStart(2, '0')}
              </span>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  onClick={() => setFsMuted((m) => !m)}
                  aria-label={fsMuted ? 'Unmute reels' : 'Mute reels'}
                  className={`w-10 h-10 rounded-full border backdrop-blur-md flex items-center justify-center cursor-pointer ${
                    !fsMuted
                      ? 'bg-[#B92828] border-[#B92828] text-white'
                      : 'bg-black/60 border-white/35 text-white'
                  }`}
                >
                  {fsMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setFullscreenIdx(null)}
                  aria-label="Close reels player"
                  className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/35 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Vertical Snap-Scroll Feed */}
            <div
              ref={fsContainerRef}
              onScroll={handleFsScroll}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              className="w-full h-[100dvh] overflow-y-scroll snap-y snap-mandatory no-scrollbar overscroll-contain"
            >
              {reels.map((reel, idx) => (
                <div
                  key={reel.id}
                  onClick={() => setFsMuted((m) => !m)}
                  className="relative w-full h-[100dvh] snap-start snap-always flex items-center justify-center bg-black overflow-hidden"
                >
                  <video
                    ref={(el) => {
                      fsVideoRefs.current[idx] = el;
                    }}
                    src={reel.video}
                    autoPlay
                    loop
                    muted={idx !== activeFsIdx || fsMuted}
                    playsInline
                    className="w-full h-full max-w-[560px] object-cover"
                  />

                  <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

                  {/* Bottom Reel Info & Direct Shop / WhatsApp Action */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute inset-x-0 bottom-0 max-w-[560px] mx-auto px-5 pt-4 pb-safe flex flex-col gap-3 z-20"
                  >
                    <div>
                      <span className="inline-block bg-white/15 backdrop-blur-md border border-white/25 px-2.5 py-0.5 rounded-full font-micro text-[9px] font-bold">
                        {reel.tag}
                      </span>
                      <h3 className="font-grotesque text-2xl font-bold mt-2 leading-tight">
                        {reel.title}
                      </h3>
                      <p className="text-[13px] text-white/85 mt-1 leading-snug">{reel.caption}</p>
                    </div>

                    {reel.whatsappText ? (
                      <a
                        href={buildWhatsAppUrl(reel.whatsappText)}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full h-12 rounded-2xl bg-white text-[#0B0A09] active:bg-[#B92828] active:text-white transition-colors font-micro text-[10.5px] font-bold flex items-center justify-center"
                      >
                        {reel.ctaLabel} →
                      </a>
                    ) : (
                      <a
                        href={reel.ctaHref}
                        onClick={() => setFullscreenIdx(null)}
                        className="w-full h-12 rounded-2xl bg-white text-[#0B0A09] active:bg-[#B92828] active:text-white transition-colors font-micro text-[10.5px] font-bold flex items-center justify-center"
                      >
                        {reel.ctaLabel} →
                      </a>
                    )}

                    {idx < reels.length - 1 && (
                      <div className="flex items-center justify-center gap-1 font-micro text-[8.5px] text-white/60 pb-1">
                        <ChevronUp className="w-3.5 h-3.5 animate-bounce" />
                        <span>SWIPE UP FOR NEXT VIDEO</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
