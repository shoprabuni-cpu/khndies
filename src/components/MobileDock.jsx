import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shirt, Crown, Film, Grid2X2, ShoppingBag } from 'lucide-react';
import { showroomSound } from '../utils/soundEngine';

const DOCK_ROOMS = [
  { id: 'lookbook', label: 'LOOKS', Icon: Sparkles },
  { id: 'the-rail', label: 'RAIL', Icon: Shirt },
  { id: 'atelier', label: 'VAULT', Icon: Crown },
  { id: 'reels', label: 'REELS', Icon: Film },
];

/**
 * Native iOS/Android-Style Floating Frosted Bottom Tab Bar (md:hidden)
 * Features safe-area bottom inset clearance, Framer Motion sliding active pill,
 * and a spring-pulsing crimson Bag badge for 1-thumb mobile showroom navigation.
 */
export default function MobileDock({
  activeRoom,
  dark,
  bagCount,
  bagPulseKey = 0,
  onJumpTo,
  onOpenIndex,
  onOpenBag,
}) {
  // Highlight Vault when inside either Agbada or Kaftans; highlight Looks when in Archive if needed
  const normalizedActive = activeRoom === 'kaftans' ? 'atelier' : activeRoom;

  return (
    <nav
      aria-label="Mobile Showroom Navigation"
      className={`md:hidden fixed left-3 right-3 bottom-safe-dock z-50 rounded-2xl border backdrop-blur-xl shadow-[0_18px_42px_rgba(0,0,0,0.28)] transition-colors duration-300 px-1.5 py-1.5 ${
        dark
          ? 'bg-[#121110]/90 border-white/18 text-white'
          : 'bg-[#F6F4EF]/92 border-[#0D0C0B]/18 text-[#0D0C0B]'
      }`}
    >
      <div className="grid grid-cols-6 items-center gap-0.5 h-[50px]">
        {DOCK_ROOMS.map(({ id, label, Icon }) => {
          const active = normalizedActive === id;
          return (
            <button
              key={id}
              onClick={() => {
                showroomSound.playTick();
                onJumpTo(id);
              }}
              className={`relative h-full rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition-transform ${
                active
                  ? dark
                    ? 'text-[#0B0A09]'
                    : 'text-white'
                  : dark
                  ? 'text-[#D2CCC2]'
                  : 'text-[#3D3934]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-dock-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className={`absolute inset-0 rounded-xl ${
                    dark ? 'bg-white' : 'bg-[#0D0C0B]'
                  }`}
                />
              )}
              <Icon className="relative z-10 w-[16px] h-[16px]" strokeWidth={2} />
              <span className="relative z-10 font-micro text-[8px] font-bold tracking-[0.1em]">
                {label}
              </span>
            </button>
          );
        })}

        <button
          onClick={() => {
            showroomSound.playTick();
            onOpenIndex();
          }}
          className={`h-full rounded-xl flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform cursor-pointer ${
            dark ? 'text-[#D2CCC2]' : 'text-[#3D3934]'
          }`}
          aria-label="Open full showroom index"
        >
          <Grid2X2 className="w-[16px] h-[16px]" strokeWidth={2} />
          <span className="font-micro text-[8px] font-bold tracking-[0.1em]">INDEX</span>
        </button>

        <motion.button
          key={bagPulseKey}
          initial={bagPulseKey > 0 ? { scale: 1.18 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 480, damping: 18 }}
          onClick={() => {
            showroomSound.playTick();
            onOpenBag();
          }}
          className="relative h-full rounded-xl flex flex-col items-center justify-center gap-0.5 bg-[#B92828] text-white active:scale-95 transition-transform cursor-pointer shadow-sm"
          aria-label="Open shopping bag"
        >
          <div className="relative flex items-center justify-center">
            <ShoppingBag className="w-[16px] h-[16px]" strokeWidth={2.2} />
            {bagCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-white text-[#B92828] font-micro text-[8px] font-bold flex items-center justify-center leading-none">
                {bagCount}
              </span>
            )}
          </div>
          <span className="font-micro text-[8px] font-bold tracking-[0.1em]">
            {bagCount > 0 ? `BAG (${bagCount})` : 'BAG'}
          </span>
        </motion.button>
      </div>
    </nav>
  );
}
