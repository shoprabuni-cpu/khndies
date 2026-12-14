import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/showroomData';
import { recordCustomOrder } from '../lib/storeSync';

export default function BespokeModal({ piece, onClose }) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [baseColor, setBaseColor] = useState('Same color as photo');
  const [notes, setNotes] = useState('');

  const isKaftan = piece?.category === 'KAFTAN';
  const pieceType = isKaftan ? 'Kaftan' : 'Agbada';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!piece) return;

    // Save custom fitting directly into Supabase Admin Portal
    recordCustomOrder({
      requestType: isKaftan ? 'kaftan' : 'agbada',
      designCode: piece.code,
      designName: piece.name,
      designImage: piece.image,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || null,
      preferredColor: baseColor,
      eventDate: eventDate || null,
      notes: notes.trim() || null,
    });

    const msg = [
      `Hello Mz-Khandies Kollection!`,
      `I would like to order a custom ${pieceType}:`,
      `• Design: ${pieceType.toUpperCase()} NO. ${piece.code} — ${piece.name}`,
      `• Name: ${clientName || 'Not provided'}`,
      clientPhone ? `• Phone: ${clientPhone}` : null,
      `• Preferred Color: ${baseColor}`,
      `• Event Date: ${eventDate || 'Flexible'}`,
      notes ? `• Measurements / Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <AnimatePresence>
      {piece && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#0E0D0C] text-[#F2EFE9] border border-white/15 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            <button
              onClick={onClose}
              aria-label="Close bespoke modal"
              className="absolute top-4 right-4 z-20 w-8 h-8 border border-white/20 flex items-center justify-center hover:bg-[#F2EFE9] hover:text-[#0A0A09] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-5 bg-[#080807]">
              <img
                src={piece.image}
                alt={piece.name}
                nopin="nopin"
                data-pin-nopin="true"
                className="w-full h-56 md:h-full object-cover"
              />
            </div>

            <form onSubmit={handleSubmit} className="md:col-span-7 p-6 md:p-8 flex flex-col gap-4">
              <div>
                <p className="font-micro text-[9px] text-[#8E8980]">
                  {pieceType.toUpperCase()} NO. {piece.code} · MADE TO ORDER
                </p>
                <h3 className="font-grotesque text-2xl md:text-3xl font-semibold text-[#F2EFE9] mt-1">
                  {piece.name}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#9A958C] mb-1.5">
                    YOUR NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Kwame Mensah"
                    className="w-full bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#9A958C] mb-1.5">
                    PHONE / WHATSAPP *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+233 54 000 0000"
                    className="w-full bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#9A958C] mb-1.5">
                    PREFERRED COLOR
                  </label>
                  <select
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="w-full bg-[#171614] border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                  >
                    <option>Same color as photo</option>
                    <option>Black</option>
                    <option>Ivory / White</option>
                    <option>Stone Grey</option>
                    <option>Royal Purple</option>
                  </select>
                </div>

                <div>
                  <label className="block font-micro text-[8.5px] text-[#9A958C] mb-1.5">
                    EVENT DATE
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/15 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#9A958C] mb-1.5">
                  MEASUREMENTS / NOTES
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Chest, height, cap size, or Accra in-person fitting..."
                  className="w-full bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white"
                />
              </div>

              <button
                type="submit"
                className="mt-1 w-full h-11 bg-[#F2EFE9] text-[#0A0A09] hover:bg-[#B92828] hover:text-white transition-colors font-micro text-[10px] font-medium cursor-pointer"
              >
                SEND CUSTOM ORDER ON WHATSAPP →
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
