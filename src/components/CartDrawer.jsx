import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';
import { CURRENCIES, formatPrice, buildWhatsAppUrl } from '../data/showroomData';

export default function CartDrawer({
  open,
  onClose,
  items,
  currency,
  onCurrencyChange,
  onUpdateQty,
  onRemove,
  onClear,
}) {
  const [checkoutDone, setCheckoutDone] = useState(false);
  const subtotalGHS = items.reduce((sum, it) => sum + it.priceGHS * it.qty, 0);

  const handleWhatsAppCheckout = () => {
    const lines = [
      `Hello Mz-Khandies Kollection! I'd like to place an order:`,
      '',
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.name} — Size: ${it.size} × ${it.qty} (${formatPrice(
            it.priceGHS * it.qty,
            currency
          )})`
      ),
      '',
      `Total: ${formatPrice(subtotalGHS, currency)}`,
      `Please confirm delivery details and payment (Mobile Money or Card).`,
    ];
    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  };

  const handleDemoPaystack = () => {
    setCheckoutDone(true);
    setTimeout(() => {
      onClear();
      setCheckoutDone(false);
      onClose();
    }, 2200);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 330, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#EFECE7] text-[#11100F] flex flex-col justify-between shadow-2xl border-l border-[#11100F]/10"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#11100F]/12 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/brand/footprints-dark.svg"
                  alt=""
                  nopin="nopin"
                  data-pin-nopin="true"
                  className="w-5 h-5"
                />
                <div>
                  <h3 className="font-grotesque text-lg font-semibold leading-none">BAG</h3>
                  <p className="font-micro text-[8.5px] text-[#767169] mt-1">
                    MZ-KHANDIES KOLLECTION
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close bag"
                className="w-8 h-8 border border-[#11100F]/20 flex items-center justify-center hover:bg-[#11100F] hover:text-[#EFECE7] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Currency Strip */}
            <div className="px-6 py-2.5 border-b border-[#11100F]/10 flex items-center justify-between">
              <span className="font-micro text-[8.5px] text-[#767169]">CURRENCY</span>
              <div className="flex items-center gap-3 font-micro text-[9px]">
                {Object.keys(CURRENCIES).map((code) => (
                  <button
                    key={code}
                    onClick={() => onCurrencyChange(code)}
                    className={`cursor-pointer pb-0.5 ${
                      currency === code
                        ? 'text-[#11100F] border-b border-[#11100F]'
                        : 'text-[#767169] hover:text-[#11100F]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {/* Items */}
            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 divide-y divide-[#11100F]/10"
            >
              {checkoutDone ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="w-10 h-10 text-[#11100F] mb-4" />
                  <h4 className="font-grotesque text-2xl font-semibold">Order Reserved</h4>
                  <p className="text-xs text-[#433F3A] mt-2 max-w-xs leading-relaxed">
                    Thank you for shopping with Mz-Khandies Kollection. Our Accra team will reach
                    out shortly to confirm your delivery and Mobile Money or card payment.
                  </p>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <img
                    src="/assets/brand/bag-full.webp"
                    alt="Empty Mz-Khandies Bag"
                    nopin="nopin"
                    data-pin-nopin="true"
                    className="w-36 h-auto opacity-90 mb-5"
                  />
                  <p className="font-grotesque text-xl font-medium">Your bag is empty</p>
                  <p className="text-xs text-[#433F3A] mt-1.5 max-w-xs leading-relaxed">
                    Browse our collections and tap Add to Bag on any outfit you love.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-4 py-4 first:pt-0">
                    <div className="w-20 h-24 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        nopin="nopin"
                        data-pin-nopin="true"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-micro text-[8.5px] text-[#767169]">{item.category}</p>
                          <h4 className="text-[13px] font-medium leading-snug mt-0.5">{item.name}</h4>
                          <p className="font-micro text-[9px] text-[#767169] mt-0.5">
                            SIZE {item.size}
                          </p>
                        </div>
                        <button
                          onClick={() => onRemove(item.id, item.size)}
                          aria-label="Remove item"
                          className="text-[#767169] hover:text-[#B92828] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#11100F]/20">
                          <button
                            onClick={() => onUpdateQty(item.id, item.size, -1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#11100F] hover:text-white transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-micro text-[10px]">{item.qty}</span>
                          <button
                            onClick={() => onUpdateQty(item.id, item.size, 1)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#11100F] hover:text-white transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-micro text-[11px] font-medium">
                          {formatPrice(item.priceGHS * item.qty, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Checkout */}
            {items.length > 0 && !checkoutDone && (
              <div className="p-6 border-t border-[#11100F]/12 space-y-2.5">
                <div className="flex items-center justify-between pb-2">
                  <span className="font-micro text-[9.5px] text-[#767169]">TOTAL</span>
                  <span className="font-micro text-base font-medium">
                    {formatPrice(subtotalGHS, currency)}
                  </span>
                </div>

                <button
                  onClick={handleWhatsAppCheckout}
                  className="w-full h-11 bg-[#11100F] text-[#EFECE7] hover:bg-[#B92828] transition-colors font-micro text-[9.5px] font-bold cursor-pointer"
                >
                  ORDER ON WHATSAPP (FASTEST) →
                </button>

                <button
                  onClick={handleDemoPaystack}
                  className="w-full h-10 border border-[#11100F] text-[#11100F] hover:bg-[#11100F] hover:text-[#EFECE7] transition-colors font-micro text-[9.5px] font-bold cursor-pointer"
                >
                  RESERVE FOR MOMO / CARD PAYMENT
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
