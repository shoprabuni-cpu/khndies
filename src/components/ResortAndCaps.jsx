import React, { useState, useRef } from 'react';
import {
  BRAND,
  STREETWEAR_DROPS,
  RESORT_MORPH_SETS,
  RESORT_EDITS,
  SIGNATURE_STYLING,
  formatPrice,
  buildWhatsAppUrl,
} from '../data/showroomData';
import HeadwearOrbit from './HeadwearOrbit';
import { MaskedHeading, DrawHairline, EditorialRise } from './ShowroomReveal';

export default function ResortAndCaps({
  currency,
  headwearItems,
  streetwearItems = STREETWEAR_DROPS,
  resortItems,
  stylingFeature = SIGNATURE_STYLING,
  onAddToBag,
}) {
  const [selectedSizes, setSelectedSizes] = useState({});
  const [addedKey, setAddedKey] = useState(null);
  const [flippedFlatlays, setFlippedFlatlays] = useState({});

  const swRefs = useRef({});
  const resortRefs = useRef({});
  const ivoryRef = useRef(null);

  const toggleFlatlay = (id) => {
    setFlippedFlatlays((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allResortSets =
    resortItems && resortItems.length ? resortItems : [...RESORT_MORPH_SETS, ...RESORT_EDITS];
  const activeStyling = stylingFeature || SIGNATURE_STYLING;

  const handleAddItem = (item, category, refEl) => {
    const size = selectedSizes[item.id] || 'M';
    const rect = refEl ? refEl.getBoundingClientRect() : null;
    onAddToBag(
      {
        id: item.id,
        name: item.name,
        category,
        priceGHS: item.priceGHS,
        size,
        image: item.image,
      },
      rect
    );
    setAddedKey(item.id);
    setTimeout(() => setAddedKey(null), 1400);
  };

  return (
    <section id="headwear" className="w-full bg-[#F2EFEA] text-[#0D0C0B]">
      {/* PART A: 3D AUTO-ROTATING ORBITAL CAP CAROUSEL */}
      <HeadwearOrbit currency={currency} items={headwearItems} onAddToBag={onAddToBag} />

      {/* PART B: FRAMELESS STREETWEAR DROPS (6 TRANSPARENT CUTOUTS — 2-COL GRID ON MOBILE!) */}
      <div className="max-w-[1520px] mx-auto px-3.5 sm:px-5 md:px-10 py-12 md:py-22 border-b border-[#0D0C0B]/15">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 pb-4 sm:pb-6">
          <div>
            <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
              READY TO SHIP
            </p>
            <MaskedHeading>
              <h2 className="font-grotesque text-3xl sm:text-5xl md:text-6xl font-bold leading-[0.94] text-[#0D0C0B] mt-1">
                Streetwear Drops
              </h2>
            </MaskedHeading>
          </div>
          <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
            06 STANDOUT PIECES · LIMITED STOCK
          </p>
        </div>
        <DrawHairline />

        <div className="mt-6 sm:mt-10 grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-x-10 sm:gap-y-12">
          {streetwearItems.map((item, idx) => {
            const currentSize = selectedSizes[item.id] || 'M';
            return (
              <EditorialRise
                key={item.id}
                delay={(idx % 3) * 0.08}
                className="group flex flex-col justify-between"
              >
                <div className="h-[175px] sm:h-[340px] flex items-center justify-center mb-2.5 sm:mb-4">
                  <img
                    ref={(el) => {
                      swRefs.current[item.id] = el;
                    }}
                    src={item.image}
                    alt={item.name}
                    nopin="nopin"
                    data-pin-nopin="true"
                    className="max-h-full max-w-full object-contain drop-shadow-[0_14px_18px_rgba(13,12,11,0.14)] transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="pt-2.5 sm:pt-4 border-t border-[#0D0C0B]/20">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3">
                    <div>
                      <h3 className="text-[12.5px] sm:text-[15px] font-semibold text-[#0D0C0B] leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="text-[10.5px] sm:text-[12px] text-[#433F3A] mt-0.5 truncate">
                        {item.category}
                      </p>
                    </div>
                    <p className="font-micro text-[11px] sm:text-[12px] font-bold text-[#0D0C0B]">
                      {formatPrice(item.priceGHS, currency)}
                    </p>
                  </div>

                  <div className="mt-2.5 sm:mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-1 flex-wrap">
                      {item.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSizes((p) => ({ ...p, [item.id]: sz }))}
                          className={`min-w-[24px] sm:w-8 h-6 sm:h-7 px-1 font-micro text-[9px] sm:text-[10px] border transition-colors cursor-pointer ${
                            currentSize === sz
                              ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                              : 'bg-white border-[#0D0C0B]/40 text-[#0D0C0B] hover:border-[#0D0C0B]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => handleAddItem(item, 'Streetwear', swRefs.current[item.id])}
                      className={`w-full sm:w-auto h-8 px-3 sm:px-5 font-micro text-[9.5px] sm:text-[10px] font-bold transition-colors cursor-pointer ${
                        addedKey === item.id
                          ? 'bg-[#B92828] text-white'
                          : 'bg-[#0D0C0B] text-white hover:bg-[#B92828]'
                      }`}
                    >
                      {addedKey === item.id ? 'IN BAG ✓' : 'ADD TO BAG'}
                    </button>
                  </div>
                </div>
              </EditorialRise>
            );
          })}
        </div>
      </div>

      {/* PART C: ALL 6 RESORT CO-ORDS OPENLY VISIBLE (2-COL GRID ON MOBILE + FLAT-LAY REVEAL) */}
      <div className="max-w-[1520px] mx-auto px-3.5 sm:px-5 md:px-10 py-12 md:py-22">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 pb-4 sm:pb-6">
          <div>
            <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
              06 MATCHING TWO-PIECE SETS
            </p>
            <MaskedHeading>
              <h2 className="font-grotesque text-3xl sm:text-5xl md:text-6xl font-bold leading-[0.94] text-[#0D0C0B] mt-1">
                Resort &amp; Personal Styling
              </h2>
            </MaskedHeading>
          </div>
          <p className="font-micro text-[9.5px] sm:text-[10.5px] text-[#433F3A]">
            <span className="hidden sm:inline">HOVER ANY PHOTO TO SEE THE OUTFIT UP CLOSE</span>
            <span className="sm:hidden">TAP ANY PHOTO TO SEE THE OUTFIT UP CLOSE</span>
          </p>
        </div>
        <DrawHairline />

        <div className="mt-6 sm:mt-10 grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-x-8 sm:gap-y-12">
          {allResortSets.map((item, idx) => {
            const currentSize = selectedSizes[item.id] || 'M';
            const isFlipped = Boolean(flippedFlatlays[item.id]);
            return (
              <EditorialRise
                key={item.id}
                delay={(idx % 3) * 0.08}
                className="group flex flex-col justify-between"
              >
                <div
                  onClick={() => item.flatlay && toggleFlatlay(item.id)}
                  className={`relative aspect-[3/4] overflow-hidden bg-[#E6E2DA] ${
                    item.flatlay ? 'cursor-pointer' : ''
                  }`}
                >
                  <img
                    ref={(el) => {
                      resortRefs.current[item.id] = el;
                    }}
                    src={item.image}
                    alt={item.name}
                    nopin="nopin"
                    data-pin-nopin="true"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  {item.flatlay && (
                    <img
                      src={item.flatlay}
                      alt={`${item.name} — Fabric Flat-Lay`}
                      nopin="nopin"
                      data-pin-nopin="true"
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out ${
                        isFlipped ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    />
                  )}

                  {item.flatlay && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFlatlay(item.id);
                      }}
                      className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-[#0D0C0B]/85 backdrop-blur-xs text-white px-2 sm:px-2.5 py-0.5 sm:py-1 font-micro text-[8px] sm:text-[9px] tracking-[0.14em]"
                    >
                      <span className="hidden sm:inline">
                        {isFlipped ? 'ON MODEL' : 'SEE OUTFIT'}
                      </span>
                      <span className="sm:hidden">{isFlipped ? 'ON MODEL' : 'SEE OUTFIT'}</span>
                    </button>
                  )}
                </div>

                <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-3.5 border-t border-[#0D0C0B]/20 flex flex-col gap-2 sm:gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3">
                    <div>
                      <h3 className="text-[12px] sm:text-[15px] font-semibold text-[#0D0C0B] leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="text-[10px] sm:text-[12px] text-[#433F3A] mt-0.5 line-clamp-1">
                        {item.subtitle}
                      </p>
                    </div>
                    <p className="font-micro text-[11px] sm:text-[12px] font-bold text-[#0D0C0B] whitespace-nowrap">
                      {formatPrice(item.priceGHS, currency)}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-1 flex-wrap">
                      {item.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSelectedSizes((p) => ({ ...p, [item.id]: sz }))}
                          className={`min-w-[24px] sm:w-8 h-6 sm:h-7 px-1 font-micro text-[9px] sm:text-[10px] border transition-colors cursor-pointer ${
                            currentSize === sz
                              ? 'bg-[#0D0C0B] text-white border-[#0D0C0B] font-bold'
                              : 'bg-white border-[#0D0C0B]/40 text-[#0D0C0B] hover:border-[#0D0C0B]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() =>
                        handleAddItem(item, 'Resort Co-ord', resortRefs.current[item.id])
                      }
                      className={`w-full sm:w-auto h-8 px-3 sm:px-5 font-micro text-[9.5px] sm:text-[10px] font-bold transition-colors cursor-pointer ${
                        addedKey === item.id
                          ? 'bg-[#B92828] text-white'
                          : 'bg-[#0D0C0B] text-white hover:bg-[#B92828]'
                      }`}
                    >
                      {addedKey === item.id ? 'IN BAG ✓' : 'ADD TO BAG'}
                    </button>
                  </div>
                </div>
              </EditorialRise>
            );
          })}
        </div>

        {/* Dedicated Dark-Studio Personal Styling Block */}
        <EditorialRise className="mt-10 md:mt-16 bg-[#11100F] text-[#F4F1EB] grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden">
          <div className="lg:col-span-6 grid grid-cols-2 bg-black">
            <div className="relative min-h-[240px] sm:min-h-[380px] lg:min-h-[540px] overflow-hidden border-r border-white/10">
              <video
                src={activeStyling.btsVideo}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/80 text-white px-2 sm:px-2.5 py-0.5 sm:py-1 font-micro text-[8px] sm:text-[9px]">
                BEHIND THE SCENES
              </span>
            </div>
            <div className="relative min-h-[240px] sm:min-h-[380px] lg:min-h-[540px] overflow-hidden">
              <img
                ref={ivoryRef}
                src={activeStyling.image}
                alt={activeStyling.name}
                nopin="nopin"
                data-pin-nopin="true"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/80 text-white px-2 sm:px-2.5 py-0.5 sm:py-1 font-micro text-[8px] sm:text-[9px]">
                IVORY TWO-PIECE SET
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 p-5 sm:p-8 md:p-12 flex flex-col justify-between gap-6 md:gap-8">
            <div>
              <p className="font-micro text-[11px] text-[#C8C2B8]">
                PERSONAL STYLING BY MZ-KHANDIES
              </p>
              <h3 className="font-grotesque text-3xl sm:text-4xl md:text-5xl font-bold mt-3 leading-[0.98] text-white">
                Dressed With Confidence &amp; Purpose.
              </h3>
              <p className="text-[15px] text-[#E2DDD4] mt-4 max-w-xl leading-relaxed">
                “{BRAND.stylingQuote}”
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-white/15">
                <div>
                  <p className="font-micro text-[10.5px] text-white font-bold">
                    01 / PERSONAL STYLING
                  </p>
                  <p className="text-xs text-[#C8C2B8] mt-1">
                    Thoughtful outfits put together for your everyday life, weddings, and special events.
                  </p>
                </div>
                <div>
                  <p className="font-micro text-[10.5px] text-white font-bold">
                    02 / WARDROBE REFRESH
                  </p>
                  <p className="text-xs text-[#C8C2B8] mt-1">
                    Full wardrobe planning, signature style direction, and private one-on-one fittings.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/15">
              <button
                onClick={() => handleAddItem(activeStyling, 'Designed & Styled', ivoryRef.current)}
                className={`h-12 px-6 font-micro text-[10.5px] font-bold transition-colors cursor-pointer ${
                  addedKey === activeStyling.id
                    ? 'bg-[#B92828] text-white'
                    : 'bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white'
                }`}
              >
                {addedKey === activeStyling.id
                  ? 'ADDED TO BAG ✓'
                  : `ADD IVORY SET · ${formatPrice(activeStyling.priceGHS, currency)}`}
              </button>

              <a
                href={buildWhatsAppUrl(
                  'Hello Mz-Khandies Kollection! I would like to book a Personal / Wardrobe & Image Styling session.'
                )}
                target="_blank"
                rel="noreferrer"
                className="h-12 px-6 border-2 border-white text-white hover:bg-white hover:text-[#0B0A09] transition-colors font-micro text-[10.5px] font-bold inline-flex items-center"
              >
                BOOK STYLING SESSION →
              </a>
            </div>
          </div>
        </EditorialRise>
      </div>
    </section>
  );
}
