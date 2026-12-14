import React, { useState, useEffect, useCallback, useRef } from 'react';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import { ScrollProgressBar } from './components/ShowroomReveal';
import ShowroomFloorGuide from './components/ShowroomFloorGuide';
import LookbookStage from './components/LookbookStage';
import TheRail from './components/TheRail';
import AgbadaAtelier from './components/AgbadaAtelier';
import KaftanHouse from './components/KaftanHouse';
import KineticRibbon from './components/KineticRibbon';
import ResortAndCaps from './components/ResortAndCaps';
import StudioReels from './components/StudioReels';
import BagDropOverlay from './components/BagDropOverlay';
import CartDrawer from './components/CartDrawer';
import BespokeModal from './components/BespokeModal';
import SizeGuideDrawer from './components/SizeGuideDrawer';
import ShowroomIndexModal from './components/ShowroomIndexModal';
import DeliveryInfoModal from './components/DeliveryInfoModal';
import { BRAND, buildWhatsAppUrl } from './data/showroomData';
import { showroomSound } from './utils/soundEngine';
import { DEFAULT_CATALOG, DEFAULT_SETTINGS, fetchLiveStoreData } from './lib/storeSync';

const ROOM_IDS = ['lookbook', 'the-rail', 'atelier', 'kaftans', 'headwear', 'reels'];

export default function App() {
  const [currency, setCurrency] = useState('GHS');
  const [cartItems, setCartItems] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [deliveryInfoOpen, setDeliveryInfoOpen] = useState(false);
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const [dropEvent, setDropEvent] = useState(null);
  const [bespokePiece, setBespokePiece] = useState(null);
  const [activeRoom, setActiveRoom] = useState('lookbook');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sheetLockCount, setSheetLockCount] = useState(0);
  const [liveCatalog, setLiveCatalog] = useState(DEFAULT_CATALOG);
  const [liveSettings, setLiveSettings] = useState(DEFAULT_SETTINGS);

  const lenisRef = useRef(null);

  // Hydrate live products & store settings from Supabase in background (instant local render first!)
  useEffect(() => {
    let mounted = true;
    fetchLiveStoreData().then(({ catalog, settings }) => {
      if (!mounted) return;
      setLiveCatalog(catalog);
      setLiveSettings(settings);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLockScroll = useCallback((locked) => {
    setSheetLockCount((c) => Math.max(0, c + (locked ? 1 : -1)));
  }, []);

  // Silky Lenis Smooth Inertia Scrolling on desktop fine pointers only;
  // mobile touch devices keep 100% native hardware-accelerated iOS/Android scrolling!
  useEffect(() => {
    const isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    if (isTouchDevice) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis scroll when any full-screen overlay/drawer/mobile-sheet is open
  useEffect(() => {
    const anyLocked = Boolean(
      bagOpen || indexOpen || sizeGuideOpen || deliveryInfoOpen || bespokePiece || sheetLockCount > 0
    );
    if (lenisRef.current) {
      if (anyLocked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    document.body.style.overflow = anyLocked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [bagOpen, indexOpen, sizeGuideOpen, deliveryInfoOpen, bespokePiece, sheetLockCount]);

  // Smooth jump to any showroom room via Lenis
  const jumpToRoom = useCallback((id) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Track which room is currently in the center of the viewport
  useEffect(() => {
    const observers = [];
    ROOM_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveRoom(id);
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const darkSectionActive = activeRoom === 'atelier';

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    showroomSound.setEnabled(next);
    if (next) showroomSound.playTick();
  };

  const addSingleItem = useCallback((item, startRect, options = {}) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id && x.size === item.size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...item, qty: 1 }];
    });

    setDropEvent({
      id: Date.now() + Math.random(),
      image: item.image,
      startRect,
      fromHanger: Boolean(options.fromHanger),
      label: `${item.name.slice(0, 24)} · ${item.size}`,
    });
    setTimeout(() => setBagPulseKey((k) => k + 1), 560);
  }, []);

  const addMultipleItems = useCallback((items, startRect, label) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const item of items) {
        const idx = next.findIndex((x) => x.id === item.id && x.size === item.size);
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        else next.push({ ...item, qty: 1 });
      }
      return next;
    });

    if (items[0]) {
      setDropEvent({
        id: Date.now() + Math.random(),
        image: items[0].image,
        startRect,
        fromHanger: false,
        label: label || 'LOOK IN BAG',
      });
      setTimeout(() => setBagPulseKey((k) => k + 1), 560);
    }
  }, []);

  const updateQty = (id, size, delta) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.id === id && it.size === size ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const removeItem = (id, size) => {
    setCartItems((prev) => prev.filter((it) => !(it.id === id && it.size === size)));
  };

  const totalBagCount = cartItems.reduce((sum, it) => sum + it.qty, 0);

  return (
    <div className="min-h-screen bg-[#EFECE7] text-[#11100F]">
      <Preloader />
      <CustomCursor />

      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        bagCount={totalBagCount}
        bagPulseKey={bagPulseKey}
        onOpenBag={() => setBagOpen(true)}
        onOpenIndex={() => setIndexOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onJumpTo={jumpToRoom}
        activeRoom={activeRoom}
        darkSectionActive={darkSectionActive}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <ScrollProgressBar dark={darkSectionActive} />

      <ShowroomFloorGuide
        activeRoom={activeRoom}
        dark={darkSectionActive}
        onJumpTo={jumpToRoom}
      />

      <main>
        {liveSettings.announcement_text && (
          <div className="fixed top-[52px] md:top-15 left-0 right-0 z-40 bg-[#B92828] text-white text-center py-1.5 px-4 font-micro text-[9.5px] font-bold">
            {liveSettings.announcement_text}
          </div>
        )}

        <LookbookStage
          currency={currency}
          looks={liveCatalog.lookbook}
          onAddToBag={addSingleItem}
          onAddMultipleToBag={addMultipleItems}
          onLockScroll={handleLockScroll}
        />

        <TheRail
          currency={currency}
          items={liveCatalog.rail}
          onAddToBag={addSingleItem}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onLockScroll={handleLockScroll}
        />

        <AgbadaAtelier
          items={liveCatalog.agbada}
          onRequestBespoke={(piece) => setBespokePiece(piece)}
          onLockScroll={handleLockScroll}
        />

        <KaftanHouse
          items={liveCatalog.kaftan}
          onRequestBespoke={(piece) => setBespokePiece(piece)}
        />

        {/* Velocity-Reactive Kinetic Brand Ribbon */}
        <KineticRibbon />

        <ResortAndCaps
          currency={currency}
          headwearItems={liveCatalog.headwear}
          streetwearItems={liveCatalog.streetwear}
          resortItems={liveCatalog.resort}
          stylingFeature={liveCatalog.styling}
          onAddToBag={addSingleItem}
        />

        <StudioReels reels={liveCatalog.reels} onLockScroll={handleLockScroll} />
      </main>

      {/* High-Contrast Architectural Footer */}
      <footer className="bg-[#0B0A09] text-[#F4F1EB] py-16 border-t border-white/15">
        <div className="max-w-[1520px] mx-auto px-5 md:px-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src="/assets/brand/footprints-light.svg"
                alt=""
                nopin="nopin"
                data-pin-nopin="true"
                className="w-6 h-6"
              />
              <div>
                <span className="font-grotesque text-lg font-bold tracking-[0.14em] block">
                  {BRAND.name}
                </span>
                <span className="font-micro text-[10px] text-[#C8C2B8]">
                  {BRAND.motto}
                </span>
              </div>
            </div>
            <p className="text-[13.5px] text-[#D0CAC0] max-w-sm leading-relaxed mt-3">
              {BRAND.tagline}. Modern Afro-luxury unisex collections, custom Kaftans &amp; Agbadas,
              and personal styling in Accra, Ghana — delivered worldwide.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                onClick={() => setIndexOpen(true)}
                className="px-4 py-2 border border-white/35 font-micro text-[9.5px] hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
              >
                SHOP ALL PIECES
              </button>
              <button
                onClick={() => setSizeGuideOpen(true)}
                className="px-4 py-2 border border-white/35 font-micro text-[9.5px] hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
              >
                SIZE GUIDE &amp; CUSTOM FIT
              </button>
              <button
                onClick={() => setDeliveryInfoOpen(true)}
                className="px-4 py-2 border border-white/35 font-micro text-[9.5px] hover:bg-white hover:text-[#0B0A09] transition-colors cursor-pointer"
              >
                DELIVERY &amp; RETURNS
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 font-micro text-[11px] text-[#D6D1C8]">
            <p className="text-white font-bold mb-3">EXPLORE</p>
            <button
              onClick={() => jumpToRoom('lookbook')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              01 / LOOKBOOK
            </button>
            <button
              onClick={() => jumpToRoom('the-rail')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              02 / THE RAIL
            </button>
            <button
              onClick={() => jumpToRoom('atelier')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              03 / AGBADA COLLECTION
            </button>
            <button
              onClick={() => jumpToRoom('kaftans')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              04 / THE KAFTAN HOUSE
            </button>
            <button
              onClick={() => jumpToRoom('headwear')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              05 / CAPS · STREETWEAR · RESORT
            </button>
            <button
              onClick={() => jumpToRoom('reels')}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              06 / VIDEOS &amp; FITTINGS
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="font-micro text-[11px] text-white font-bold">GET IN TOUCH</p>
            <p className="text-sm text-[#E5E0D8]">
              {BRAND.phonePrimary} / {BRAND.phoneSecondary}
            </p>
            <p className="text-sm text-[#D0CAC0]">{BRAND.email}</p>
            <p className="font-micro text-[10px] text-[#B8B2A8] pt-1">
              MTN MOMO · TELECEL CASH · VISA / MASTERCARD · WORLDWIDE DELIVERY
            </p>
            <a
              href={buildWhatsAppUrl(
                'Hello Mz-Khandies Kollection! I am browsing your store and would love some styling help.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 bg-white text-[#0B0A09] hover:bg-[#B92828] hover:text-white transition-colors px-6 py-3 font-micro text-[10.5px] font-bold"
            >
              CHAT ON WHATSAPP →
            </a>
          </div>
        </div>

        <div className="max-w-[1520px] mx-auto px-5 md:px-10 mt-12 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 font-micro text-[10px] text-[#B8B2A8]">
          <span>
            © {new Date().getFullYear()} {BRAND.fullName}
          </span>
          <div className="flex items-center gap-4">
            <span>FB · TIKTOK · IG — {BRAND.handle}</span>
            <a
              href="/admin"
              className="text-white/55 hover:text-white transition-colors underline underline-offset-4"
            >
              STUDIO LOGIN
            </a>
          </div>
        </div>
      </footer>

      <BagDropOverlay dropEvent={dropEvent} onFinish={() => setDropEvent(null)} />

      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cartItems}
        currency={currency}
        settings={liveSettings}
        onCurrencyChange={setCurrency}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        onClear={() => setCartItems([])}
        onOpenDeliveryInfo={() => setDeliveryInfoOpen(true)}
      />

      <BespokeModal piece={bespokePiece} onClose={() => setBespokePiece(null)} />

      <SizeGuideDrawer open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      <DeliveryInfoModal open={deliveryInfoOpen} onClose={() => setDeliveryInfoOpen(false)} />

      <ShowroomIndexModal
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        currency={currency}
        catalog={liveCatalog}
        onAddToBag={addSingleItem}
        onRequestBespoke={(piece) => setBespokePiece(piece)}
      />
    </div>
  );
}
