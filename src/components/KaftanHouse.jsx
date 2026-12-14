import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  KAFTAN_ITEMS,
  GROOMSMEN_PROOF,
  buildWhatsAppUrl,
} from '../data/showroomData';
import { showroomSound } from '../utils/soundEngine';
import { MaskedHeading, DrawHairline, EditorialRise, LUXURY_EASE } from './ShowroomReveal';

/**
 * ROOM 04 — "The Kaftan House" · Custom-Order-Only Tailored Kaftans
 * Desktop: 6-panel hover-to-expand alcove runway.
 * Mobile: Crisp 2-column editorial grid.
 * Every Kaftan is tailored to exact measurements via the Custom Order consultation modal.
 */
export default function KaftanHouse({ items: propItems, onRequestBespoke }) {
  const items = propItems && propItems.length ? propItems : KAFTAN_ITEMS;
  const [expandedIdx, setExpandedIdx] = useState(0);

  return (
    <section
      id="kaftans"
      className="relative w-full bg-[#E8E4DC] text-[#0D0C0B] py-12 md:py-22 border-b border-[#0D0C0B]/15"
    >
      <div className="max-w-[1520px] mx-auto px-3.5 sm:px-5 md:px-10">
        {/* Crisp Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 pb-4 md:pb-6">
          <div>
            <p className="font-micro text-[9.5px] sm:text-[11px] text-[#433F3A]">
              TAILORED IN ACCRA · 06 CUSTOM SIGNATURES
            </p>
            <MaskedHeading>
              <h2 className="font-grotesque text-3xl sm:text-6xl md:text-7xl font-bold leading-[0.92] text-[#0D0C0B] mt-1">
                The Kaftan House
              </h2>
            </MaskedHeading>
          </div>
          <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A] md:text-right leading-relaxed">
            <span className="hidden lg:inline">
              HOVER ANY LOOK TO EXPAND
              <br />
            </span>
            MADE TO ORDER · TAILORED TO YOUR MEASUREMENTS
          </p>
        </div>
        <DrawHairline />

        {/* DESKTOP: 6-PANEL HOVER-TO-EXPAND ALCOVE RUNWAY */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.78, ease: LUXURY_EASE }}
          className="hidden lg:flex gap-2 mt-8 h-[72vh] min-h-[540px] max-h-[700px] w-full"
        >
          {items.map((kaftan, idx) => {
            const isExpanded = idx === expandedIdx;

            return (
              <div
                key={kaftan.id}
                onMouseEnter={() => {
                  if (idx !== expandedIdx) {
                    setExpandedIdx(idx);
                    showroomSound.playTick();
                  }
                }}
                style={{
                  flexGrow: isExpanded ? 3.5 : 0.85,
                  flexBasis: 0,
                  transition: 'flex-grow 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative h-full overflow-hidden bg-[#191816] select-none group"
              >
                <img
                  src={kaftan.image}
                  alt={kaftan.name}
                  nopin="nopin"
                  data-pin-nopin="true"
                  className={`w-full h-full object-cover object-top transition-all duration-700 ease-out ${
                    isExpanded ? 'scale-100 brightness-100' : 'scale-105 brightness-[0.68]'
                  }`}
                />

                {/* Smooth Gradient Scrim */}
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                    isExpanded
                      ? 'bg-gradient-to-t from-black/88 via-black/25 to-black/15 opacity-100'
                      : 'bg-gradient-to-t from-black/75 via-transparent to-black/20 opacity-90'
                  }`}
                />

                {/* Top Number Tag */}
                <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-xs border border-white/25 px-2.5 py-1 font-micro text-[10px] text-white font-bold">
                  {kaftan.code}
                </div>

                {/* Collapsed Minimal Peek Label */}
                {!isExpanded && (
                  <div className="absolute bottom-5 left-3 right-3 text-white pointer-events-none">
                    <p className="font-grotesque text-[13px] font-semibold leading-snug line-clamp-2">
                      {kaftan.name}
                    </p>
                    <p className="font-micro text-[9px] text-white/80 mt-1">MADE TO ORDER</p>
                  </div>
                )}

                {/* Expanded Custom-Order Panel */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-6 text-white transition-all duration-500 ${
                    isExpanded
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-6 pointer-events-none'
                  }`}
                >
                  <p className="font-micro text-[10px] text-[#E5DFD5]">
                    {kaftan.silhouette} · {kaftan.palette}
                  </p>
                  <div className="flex items-end justify-between gap-4 mt-1">
                    <h3 className="font-grotesque text-2xl xl:text-3xl font-bold leading-tight">
                      {kaftan.name}
                    </h3>
                    <span className="font-micro text-[10px] text-white/85 whitespace-nowrap">
                      MADE TO ORDER
                    </span>
                  </div>
                  <p className="text-[12.5px] text-white/85 mt-2 max-w-md leading-relaxed line-clamp-2">
                    {kaftan.story}
                  </p>

                  <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-micro text-[9.5px] text-white/80">
                      TAILORED IN 7–14 DAYS · ACCRA &amp; WORLDWIDE
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequestBespoke?.(kaftan);
                      }}
                      className="h-10 px-6 bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white transition-colors font-micro text-[10px] font-bold cursor-pointer"
                    >
                      ORDER CUSTOM FIT →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* MOBILE / TABLET: Crisp 2-Column Editorial Grid — Custom Order Only */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:hidden gap-3 sm:gap-4 mt-6">
          {items.map((kaftan) => (
            <div
              key={kaftan.id}
              className="bg-[#F2EFEA] border border-[#0D0C0B]/15 flex flex-col justify-between"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#191816]">
                <img
                  src={kaftan.image}
                  alt={kaftan.name}
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute top-2 left-2 bg-[#0D0C0B]/85 text-white px-2 py-0.5 font-micro text-[8.5px]">
                  {kaftan.code} / 06
                </span>
              </div>
              <div className="p-2.5 sm:p-3.5 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="text-[12px] sm:text-[14px] font-bold leading-snug line-clamp-2">
                    {kaftan.name}
                  </h3>
                  <p className="font-micro text-[9px] text-[#433F3A] mt-1">
                    MADE TO ORDER · CUSTOM FIT
                  </p>
                </div>

                <button
                  onClick={() => onRequestBespoke?.(kaftan)}
                  className="mt-3 w-full h-8 sm:h-9 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9px] sm:text-[10px] font-bold transition-colors cursor-pointer"
                >
                  ORDER CUSTOM FIT →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ANCHOR CAMPAIGN: DARK-STUDIO GROOMSMEN MASTERPIECE */}
        <EditorialRise className="mt-10 md:mt-16 bg-[#121110] text-[#F4F1EB] grid grid-cols-1 lg:grid-cols-12 items-center overflow-hidden shadow-[0_28px_70px_rgba(13,12,11,0.22)]">
          <div className="lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:h-[520px] overflow-hidden bg-[#1D1C1B]">
            <img
              src={GROOMSMEN_PROOF.image}
              alt={GROOMSMEN_PROOF.title}
              nopin="nopin"
              data-pin-nopin="true"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="lg:col-span-5 p-5 sm:p-8 md:p-12 flex flex-col justify-center">
            <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#D2CCC2]">
              WEDDINGS &amp; GROOMSMEN
            </p>
            <h3 className="font-grotesque text-2xl sm:text-4xl font-bold text-white mt-1.5 sm:mt-2 leading-tight">
              {GROOMSMEN_PROOF.title}
            </h3>
            <p className="text-[12.5px] sm:text-[14px] text-[#D8D3CA] mt-3 sm:mt-4 leading-relaxed">
              {GROOMSMEN_PROOF.subtitle}. Matching embroidered Kaftans, caps, and custom groom
              styling — measured and tailored in Accra, delivered worldwide.
            </p>
            <div className="mt-5 sm:mt-7">
              <a
                href={buildWhatsAppUrl(
                  'Hello Mz-Khandies Kollection! We would like to order custom Groomsmen Kaftans and Wedding Party outfits.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center h-11 sm:h-12 px-5 sm:px-7 bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white transition-colors font-micro text-[10px] sm:text-[11px] font-bold"
              >
                ORDER FOR YOUR WEDDING PARTY →
              </a>
            </div>
          </div>
        </EditorialRise>
      </div>
    </section>
  );
}
