import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Grid2X2, Ruler, Menu, X } from 'lucide-react';
import { CURRENCIES } from '../data/showroomData';

const ROOM_LINKS = [
  { id: 'lookbook', num: '01', label: 'LOOKBOOK' },
  { id: 'the-rail', num: '02', label: 'THE RAIL' },
  { id: 'atelier', num: '03', label: 'AGBADA' },
  { id: 'kaftans', num: '04', label: 'KAFTANS' },
  { id: 'headwear', num: '05', label: 'SHOP MORE' },
  { id: 'reels', num: '06', label: 'VIDEOS' },
];

export default function Navbar({
  currency,
  onCurrencyChange,
  bagCount,
  bagPulseKey,
  onOpenBag,
  onOpenIndex,
  onOpenSizeGuide,
  onJumpTo,
  activeRoom,
  darkSectionActive,
  soundEnabled,
  onToggleSound,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = darkSectionActive;
  const currencyCodes = Object.keys(CURRENCIES);

  const cycleCurrency = () => {
    const idx = currencyCodes.indexOf(currency);
    const next = currencyCodes[(idx + 1) % currencyCodes.length];
    onCurrencyChange(next);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 pt-safe transition-colors duration-300 border-b ${
        isDark
          ? 'bg-[#0B0A09]/95 backdrop-blur-md border-white/15 text-[#F4F1EB]'
          : 'bg-[#F2EFEA]/95 backdrop-blur-md border-[#0D0C0B]/15 text-[#0D0C0B]'
      }`}
    >
      <div className="max-w-[1520px] mx-auto px-3.5 md:px-10 h-[52px] md:h-15 flex items-center justify-between gap-2 md:gap-3">
        {/* Left: Crisp High-Contrast Wordmark */}
        <button
          onClick={() => {
            setMenuOpen(false);
            onJumpTo('lookbook');
          }}
          className="flex items-center gap-2 md:gap-2.5 group cursor-pointer active:scale-95 transition-transform"
        >
          <img
            src={isDark ? '/assets/brand/footprints-light.svg' : '/assets/brand/footprints-dark.svg'}
            alt="Mz-Khandies"
            nopin="nopin"
            data-pin-nopin="true"
            className="w-4.5 h-4.5 md:w-5 md:h-5"
          />
          <span className="font-grotesque text-[13px] md:text-[15px] font-bold tracking-[0.12em] uppercase">
            MZ-KHANDIES
          </span>
        </button>

        {/* Center: Desktop Room Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          {ROOM_LINKS.map((link) => {
            const active = activeRoom === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onJumpTo(link.id)}
                className={`font-micro text-[10.5px] transition-colors py-1 cursor-pointer ${
                  active
                    ? isDark
                      ? 'text-white font-bold border-b-2 border-white'
                      : 'text-[#0D0C0B] font-bold border-b-2 border-[#0D0C0B]'
                    : isDark
                    ? 'text-[#D6D1C8] hover:text-white'
                    : 'text-[#2C2926] hover:text-[#B92828]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right: INDEX · Currency · FIT GUIDE · SOUND · BAG (+ Mobile Menu Toggle) */}
        <div className="flex items-center gap-1.5 md:gap-3">
          {/* Mobile 1-Tap Currency Switcher */}
          <button
            onClick={cycleCurrency}
            aria-label={`Switch currency (currently ${currency})`}
            className={`md:hidden h-8 px-2 border font-micro text-[9px] font-bold transition-colors cursor-pointer ${
              isDark
                ? 'border-white/30 text-white'
                : 'border-[#0D0C0B]/35 text-[#0D0C0B]'
            }`}
          >
            {currency}
          </button>

          {/* Full Showroom Visual Index Grid Button (Always visible on mobile & desktop!) */}
          <button
            onClick={() => {
              setMenuOpen(false);
              onOpenIndex();
            }}
            aria-label="Open showroom index grid"
            className={`inline-flex items-center gap-1.5 h-8 md:h-auto px-2 md:px-2.5 md:py-1.5 border font-micro text-[9.5px] md:text-[10px] font-bold transition-colors cursor-pointer ${
              isDark
                ? 'border-white/35 text-white hover:bg-white hover:text-[#0B0A09]'
                : 'border-[#0D0C0B]/40 text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white'
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">SHOP ALL</span>
          </button>

          {/* Size & Custom Fit Guide (Desktop/Tablet) */}
          <button
            onClick={onOpenSizeGuide}
            title="Size Guide & Custom Measurements"
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 border font-micro text-[10px] transition-colors cursor-pointer ${
              isDark
                ? 'border-white/25 text-[#E5E0D8] hover:border-white'
                : 'border-[#0D0C0B]/30 text-[#0D0C0B] hover:border-[#0D0C0B]'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">SIZE GUIDE</span>
          </button>

          {/* Opt-in Sound Toggle (Desktop/Tablet) */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute showroom sound' : 'Enable subtle showroom sound'}
            className={`hidden md:inline-flex items-center justify-center w-8 h-8 border transition-colors cursor-pointer ${
              isDark
                ? 'border-white/25 text-[#E5E0D8] hover:border-white'
                : 'border-[#0D0C0B]/30 text-[#0D0C0B] hover:border-[#0D0C0B]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Currency Switcher (Desktop) */}
          <div
            className={`hidden md:flex items-center border ${
              isDark ? 'border-white/25' : 'border-[#0D0C0B]/30'
            }`}
          >
            {currencyCodes.map((code) => (
              <button
                key={code}
                onClick={() => onCurrencyChange(code)}
                className={`px-2 py-1.5 font-micro text-[9.5px] transition-colors cursor-pointer ${
                  currency === code
                    ? isDark
                      ? 'bg-[#F4F1EB] text-[#0B0A09] font-bold'
                      : 'bg-[#0D0C0B] text-[#F2EFEA] font-bold'
                    : isDark
                    ? 'text-[#C8C3BA] hover:text-white'
                    : 'text-[#3D3934] hover:text-[#0D0C0B]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {/* High-Contrast BAG Button (Always visible on mobile & desktop!) */}
          <motion.button
            key={bagPulseKey}
            initial={bagPulseKey > 0 ? { scale: 1.15 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => {
              setMenuOpen(false);
              onOpenBag();
            }}
            className={`flex items-center gap-1.5 md:gap-2 h-8 md:h-auto px-2.5 md:px-3 md:py-1.5 border font-micro text-[9.5px] md:text-[10.5px] font-bold cursor-pointer transition-colors ${
              isDark
                ? 'border-[#F4F1EB] text-[#F4F1EB] hover:bg-[#F4F1EB] hover:text-[#0B0A09]'
                : 'border-[#0D0C0B] bg-[#0D0C0B] text-[#FFFFFF] hover:bg-[#B92828] hover:border-[#B92828]'
            }`}
          >
            <span>BAG</span>
            <span
              className={`inline-flex items-center justify-center min-w-[16px] md:min-w-[18px] h-[16px] md:h-[18px] px-1 text-[9px] md:text-[9.5px] font-bold ${
                bagCount > 0
                  ? 'bg-[#B92828] text-white'
                  : isDark
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-[#0D0C0B]'
              }`}
            >
              {bagCount}
            </span>
          </motion.button>

          {/* Compact Mobile Rooms & Tools Menu Button (lg:hidden) */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close showroom menu' : 'Open showroom menu'}
            className={`lg:hidden inline-flex items-center justify-center w-8 h-8 border transition-colors cursor-pointer ${
              isDark
                ? 'border-white/35 text-white'
                : 'border-[#0D0C0B]/40 text-[#0D0C0B]'
            }`}
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Clean Slide-Down Rooms & Utilities Drawer (Mobile/Tablet only) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`lg:hidden overflow-hidden border-t ${
              isDark
                ? 'bg-[#0B0A09] border-white/15 text-[#F4F1EB]'
                : 'bg-[#F2EFEA] border-[#0D0C0B]/15 text-[#0D0C0B]'
            }`}
          >
            <div className="px-4 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {ROOM_LINKS.map((link) => {
                  const active = activeRoom === link.id;
                  return (
                    <button
                      key={link.id}
                      onClick={() => {
                        setMenuOpen(false);
                        onJumpTo(link.id);
                      }}
                      className={`px-3 py-2.5 border text-left font-micro text-[10px] flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? 'bg-white text-[#0B0A09] border-white font-bold'
                            : 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                          : isDark
                          ? 'border-white/20 text-[#E5E0D8]'
                          : 'border-[#0D0C0B]/20 text-[#0D0C0B]'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="opacity-60">{link.num}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-current/15">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSizeGuide();
                  }}
                  className="flex-1 h-9 border border-current/30 font-micro text-[9.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>SIZE GUIDE</span>
                </button>
                <button
                  onClick={onToggleSound}
                  className="flex-1 h-9 border border-current/30 font-micro text-[9.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>{soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
