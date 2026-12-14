import React from 'react';

const FLOORS = [
  { id: 'lookbook', num: '01', label: 'LOOKBOOK' },
  { id: 'the-rail', num: '02', label: 'THE RAIL' },
  { id: 'atelier', num: '03', label: 'AGBADA' },
  { id: 'kaftans', num: '04', label: 'KAFTANS' },
  { id: 'headwear', num: '05', label: 'SHOP MORE' },
  { id: 'reels', num: '06', label: 'VIDEOS' },
];

/**
 * Minimal Right-Edge Architectural Showroom Floor Guide (Desktop xl+)
 * Tracks active room smoothly, adapts light/dark, and glides to any room on click.
 */
export default function ShowroomFloorGuide({ activeRoom, dark, onJumpTo }) {
  return (
    <aside
      aria-label="Showroom Floor Guide"
      className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2.5"
    >
      {FLOORS.map((floor) => {
        const isActive = activeRoom === floor.id;
        return (
          <button
            key={floor.id}
            onClick={() => onJumpTo(floor.id)}
            className="group flex items-center gap-2.5 py-0.5 cursor-pointer"
          >
            <span
              className={`font-micro text-[9.5px] transition-all duration-200 ${
                isActive
                  ? dark
                    ? 'opacity-100 text-white font-bold'
                    : 'opacity-100 text-[#0D0C0B] font-bold'
                  : dark
                  ? 'opacity-0 group-hover:opacity-90 text-[#D2CCC2]'
                  : 'opacity-0 group-hover:opacity-90 text-[#433F3A]'
              }`}
            >
              {floor.label}
            </span>

            <span
              className={`font-micro text-[9px] w-5 text-right transition-colors ${
                isActive
                  ? 'text-[#B92828] font-bold'
                  : dark
                  ? 'text-white/55 group-hover:text-white'
                  : 'text-[#0D0C0B]/50 group-hover:text-[#0D0C0B]'
              }`}
            >
              {floor.num}
            </span>

            <span
              className={`block h-[2px] transition-all duration-300 ${
                isActive
                  ? 'w-5 bg-[#B92828]'
                  : dark
                  ? 'w-2 bg-white/35 group-hover:w-3.5 group-hover:bg-white'
                  : 'w-2 bg-[#0D0C0B]/30 group-hover:w-3.5 group-hover:bg-[#0D0C0B]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
