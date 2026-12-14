import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Check } from 'lucide-react';
import {
  RAIL_ITEMS,
  AGBADA_ITEMS,
  KAFTAN_ITEMS,
  HEADWEAR_PEDESTAL,
  STREETWEAR_DROPS,
  RESORT_MORPH_SETS,
  RESORT_EDITS,
  SIGNATURE_STYLING,
  formatPrice,
} from '../data/showroomData';

const CATEGORIES = [
  { key: 'all', label: 'ALL' },
  { key: 'rail', label: 'THE RAIL' },
  { key: 'agbada', label: 'AGBADA' },
  { key: 'kaftans', label: 'KAFTANS' },
  { key: 'headwear', label: 'HEADWEAR' },
  { key: 'streetwear', label: 'STREETWEAR' },
  { key: 'resort', label: 'RESORT' },
];

/**
 * Balenciaga / Jacquemus-Style Full-Screen Showroom Visual Index Contact Sheet
 * Lets fast shoppers filter & search all 40+ showroom pieces in 5 seconds.
 */
export default function ShowroomIndexModal({
  open,
  onClose,
  currency,
  catalog: liveCatalog,
  onAddToBag,
  onRequestBespoke,
}) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [addedId, setAddedId] = useState(null);

  const catalog = useMemo(() => {
    const rail = liveCatalog?.rail || RAIL_ITEMS;
    const agbada = liveCatalog?.agbada || AGBADA_ITEMS;
    const kaftan = liveCatalog?.kaftan || KAFTAN_ITEMS;
    const headwear = liveCatalog?.headwear || HEADWEAR_PEDESTAL;
    const streetwear = liveCatalog?.streetwear || STREETWEAR_DROPS;
    const resort = liveCatalog?.resort || [...RESORT_MORPH_SETS, ...RESORT_EDITS];
    const styling = liveCatalog?.styling || SIGNATURE_STYLING;

    return [
      ...rail.map((it) => ({
        id: it.id,
        name: it.name,
        category: 'rail',
        badge: it.collection,
        priceGHS: it.priceGHS,
        image: it.railImage,
        isCutout: true,
        defaultSize: it.sizes?.[0] || 'M',
      })),
      ...agbada.map((it) => ({
        id: it.id,
        name: it.name,
        category: 'agbada',
        badge: `AGBADA NO. ${it.code}`,
        priceGHS: null,
        image: it.image,
        isCutout: false,
        customOrderPiece: it,
      })),
      ...kaftan.map((it) => ({
        id: it.id,
        name: it.name,
        category: 'kaftans',
        badge: `KAFTAN NO. ${it.code}`,
        priceGHS: null,
        image: it.image,
        isCutout: false,
        customOrderPiece: it,
      })),
      ...headwear.map((it) => ({
        id: it.id,
        name: it.name,
        category: 'headwear',
        badge: 'HEADWEAR',
        priceGHS: it.priceGHS,
        image: it.image,
        isCutout: true,
        defaultSize: 'OS',
      })),
      ...streetwear.map((it) => ({
        id: it.id,
        name: it.name,
        category: 'streetwear',
        badge: 'STREETWEAR',
        priceGHS: it.priceGHS,
        image: it.image,
        isCutout: true,
        defaultSize: it.sizes?.[0] || 'M',
      })),
      ...[...resort, styling].map((it) => ({
        id: it.id,
        name: it.name,
        category: 'resort',
        badge: 'RESORT & STYLING',
        priceGHS: it.priceGHS,
        image: it.image,
        isCutout: false,
        defaultSize: it.sizes?.[0] || 'M',
      })),
    ];
  }, [liveCatalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      const catOk = filter === 'all' || item.category === filter;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catalog, filter, query]);

  const handleQuickAdd = (e, item) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onAddToBag(
      {
        id: item.id,
        name: item.name,
        category: item.badge,
        priceGHS: item.priceGHS,
        size: item.defaultSize || 'M',
        image: item.image,
      },
      rect
    );
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1300);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="fixed inset-0 z-[86] bg-[#F2EFEA]/98 backdrop-blur-md overflow-y-auto overscroll-contain"
        >
          <div className="max-w-[1520px] mx-auto px-5 md:px-10 py-8">
            {/* Sticky Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#0D0C0B]/20 sticky top-0 bg-[#F2EFEA]/96 backdrop-blur-md z-20 pt-2">
              <div>
                <p className="font-micro text-[10px] text-[#433F3A]">
                  EVERYTHING IN STORE · {filtered.length} PIECES
                </p>
                <h2 className="font-grotesque text-3xl sm:text-4xl font-bold text-[#0D0C0B]">
                  Shop All
                </h2>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#433F3A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search jacket, kaftan, cap..."
                    className="w-full h-10 pl-9 pr-3 bg-white border border-[#0D0C0B]/35 text-xs focus:outline-none focus:border-[#0D0C0B]"
                  />
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close showroom index"
                  className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors font-micro text-[10px] font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>CLOSE</span>
                </button>
              </div>
            </div>

            {/* Category Filter Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setFilter(cat.key)}
                  className={`h-9 px-4 border font-micro text-[10px] font-bold flex-shrink-0 transition-colors cursor-pointer ${
                    filter === cat.key
                      ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                      : 'bg-white border-[#0D0C0B]/30 text-[#0D0C0B] hover:border-[#0D0C0B]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Contact Sheet Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 pb-16">
              {filtered.map((item) => (
                <div
                  key={`${item.category}-${item.id}`}
                  className="flex flex-col justify-between border-b border-[#0D0C0B]/15 pb-4"
                >
                  <div>
                    <div
                      className={`aspect-[3/4] overflow-hidden mb-3 flex items-center justify-center ${
                        item.isCutout ? 'bg-[#EAE6DF] p-3' : 'bg-[#181715]'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        nopin="nopin"
                        data-pin-nopin="true"
                        className={
                          item.isCutout
                            ? 'max-h-full max-w-full object-contain'
                            : 'w-full h-full object-cover object-top'
                        }
                      />
                    </div>
                    <p className="font-micro text-[8.5px] text-[#433F3A]">{item.badge}</p>
                    <h3 className="text-[13px] font-semibold text-[#0D0C0B] mt-0.5 leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <p className="font-micro text-[11px] font-bold text-[#0D0C0B] mt-1">
                      {formatPrice(item.priceGHS, currency)}
                    </p>
                  </div>

                  <div className="mt-3">
                    {item.customOrderPiece ? (
                      <button
                        onClick={() => {
                          onClose();
                          onRequestBespoke(item.customOrderPiece);
                        }}
                        className="w-full h-8 border border-[#0D0C0B] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[9.5px] font-bold cursor-pointer"
                      >
                        ORDER CUSTOM FIT →
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleQuickAdd(e, item)}
                        className={`w-full h-8 font-micro text-[9.5px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                          addedId === item.id
                            ? 'bg-[#B92828] text-white'
                            : 'bg-[#0D0C0B] text-white hover:bg-[#B92828]'
                        }`}
                      >
                        {addedId === item.id ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>ADDED</span>
                          </>
                        ) : (
                          <span>ADD TO BAG ({item.defaultSize})</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
