import React, { useEffect, useRef, useState } from 'react';

/**
 * MANTO-style Magnetic Crimson Cursor
 * Only active inside elements with `data-cursor="DRAG" | "TAKE DOWN" | "INSPECT" | "FLIP"`
 * on fine-pointer desktop devices. Uses requestAnimationFrame spring lerp for buttery 60fps tracking.
 */
export default function CustomCursor() {
  const [label, setLabel] = useState(null);
  const [pressed, setPressed] = useState(false);
  const dotRef = useRef(null);
  const pos = useRef({ tx: -200, ty: -200, x: -200, y: -200 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let rafId = 0;

    const onMove = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
      const target = e.target?.closest?.('[data-cursor]');
      setLabel(target ? target.getAttribute('data-cursor') : null);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setLabel(null);

    const tick = () => {
      pos.current.x += (pos.current.tx - pos.current.x) * 0.22;
      pos.current.y += (pos.current.ty - pos.current.y) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[120] pointer-events-none hidden md:flex items-center justify-center"
      style={{ willChange: 'transform' }}
    >
      <div
        className={`flex items-center justify-center rounded-full bg-[#B92828] text-white font-micro text-[8.5px] font-medium text-center leading-tight px-2 transition-all duration-200 ease-out shadow-[0_10px_28px_rgba(185,40,40,0.32)] ${
          label
            ? pressed
              ? 'w-[54px] h-[54px] opacity-100 scale-90'
              : 'w-[64px] h-[64px] opacity-100 scale-100'
            : 'w-0 h-0 opacity-0 scale-50'
        }`}
      >
        {label}
      </div>
    </div>
  );
}
