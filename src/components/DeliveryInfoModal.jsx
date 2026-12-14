import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Truck, Scissors, RefreshCw, CreditCard } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/showroomData';

export default function DeliveryInfoModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="fixed inset-0 z-[88] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#F2EFEA] text-[#0D0C0B] border border-[#0D0C0B]/20 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#0D0C0B]/15 flex items-center justify-between">
              <div>
                <p className="font-micro text-[9.5px] text-[#433F3A]">MZ-KHANDIES KOLLECTION</p>
                <h3 className="font-grotesque text-2xl font-bold mt-0.5">
                  Delivery, Custom Tailoring &amp; Returns
                </h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close delivery info"
                className="w-9 h-9 border border-[#0D0C0B]/30 flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-[13px] text-[#2F2C28] leading-relaxed">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-micro text-[10px] font-bold text-[#0D0C0B]">
                  <Truck className="w-4 h-4 text-[#B92828]" />
                  <span>DELIVERY TIMELINES</span>
                </div>
                <p>
                  <strong>Accra:</strong> Same-day or next-day courier delivery (GHS 50), or free
                  studio pickup.
                </p>
                <p>
                  <strong>Other Regions in Ghana:</strong> 1–3 working days (GHS 100).
                </p>
                <p>
                  <strong>Worldwide (DHL Express):</strong> 4–7 business days with tracking (GHS
                  450).
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-micro text-[10px] font-bold text-[#0D0C0B]">
                  <Scissors className="w-4 h-4 text-[#B92828]" />
                  <span>CUSTOM TAILORING</span>
                </div>
                <p>
                  <strong>Ready-to-Wear:</strong> Ships within 24–48 hours.
                </p>
                <p>
                  <strong>Custom Kaftans &amp; Agbadas:</strong> Hand-crafted to your exact
                  measurements in <strong>7–14 days</strong>. Need an urgent wedding outfit? Message
                  us on WhatsApp for express tailoring.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-micro text-[10px] font-bold text-[#0D0C0B]">
                  <CreditCard className="w-4 h-4 text-[#B92828]" />
                  <span>PAYMENT OPTIONS</span>
                </div>
                <p>
                  Pay securely online with <strong>MTN Mobile Money, Telecel Cash, AirtelTigo Money</strong>,
                  or <strong>Visa / Mastercard</strong>, or place your order directly with our team
                  on WhatsApp.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-micro text-[10px] font-bold text-[#0D0C0B]">
                  <RefreshCw className="w-4 h-4 text-[#B92828]" />
                  <span>EXCHANGES &amp; CARE</span>
                </div>
                <p>
                  Unworn ready-to-wear items can be exchanged within <strong>7 days</strong>. Custom
                  tailored outfits include complimentary studio adjustments. Dry-cleaning is
                  recommended for embroidered Agbadas and Kaftans.
                </p>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="px-6 py-4 border-t border-[#0D0C0B]/15 bg-[#EAE6DF] flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#433F3A]">
                Questions? Reach us at <strong>{BRAND.phonePrimary}</strong>
              </span>
              <a
                href={buildWhatsAppUrl(
                  'Hello Mz-Khandies Kollection! I have a question about delivery or custom sizing.'
                )}
                target="_blank"
                rel="noreferrer"
                className="h-10 px-5 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors font-micro text-[10px] font-bold inline-flex items-center"
              >
                CHAT ON WHATSAPP →
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
