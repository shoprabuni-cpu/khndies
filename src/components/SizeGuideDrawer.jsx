import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/showroomData';
import { recordCustomOrder } from '../lib/storeSync';

const SIZE_CHART = [
  { size: 'S', chestCm: '96–102', chestIn: '38–40', shoulderCm: '45', shoulderIn: '17.7', waistCm: '76–81', waistIn: '30–32', lengthCm: '66', lengthIn: '26.0' },
  { size: 'M', chestCm: '103–109', chestIn: '40.5–43', shoulderCm: '47', shoulderIn: '18.5', waistCm: '82–87', waistIn: '32–34', lengthCm: '68', lengthIn: '26.8' },
  { size: 'L', chestCm: '110–116', chestIn: '43.5–45.5', shoulderCm: '49', shoulderIn: '19.3', waistCm: '88–94', waistIn: '34.5–37', lengthCm: '71', lengthIn: '28.0' },
  { size: 'XL', chestCm: '117–124', chestIn: '46–49', shoulderCm: '51', shoulderIn: '20.1', waistCm: '95–102', waistIn: '37.5–40', lengthCm: '74', lengthIn: '29.1' },
];

/**
 * Interactive Size & Custom Measurements Slide-Over Drawer
 * Includes CM/IN unit toggle + direct "Send My Measurements to Studio on WhatsApp" form.
 */
export default function SizeGuideDrawer({ open, onClose }) {
  const [unit, setUnit] = useState('in'); // 'in' | 'cm'
  const [form, setForm] = useState({
    name: '',
    piece: '',
    chest: '',
    shoulder: '',
    waist: '',
    height: '',
  });

  const handleSendMeasurements = (e) => {
    e.preventDefault();

    // Save custom measurements directly into Supabase Admin Portal
    recordCustomOrder({
      requestType: 'measurements',
      designName: form.piece.trim() || 'Custom Fit Measurements',
      clientName: form.name.trim(),
      measurements: {
        unit: unit.toUpperCase(),
        chest: form.chest ? `${form.chest} ${unit}` : '',
        shoulder: form.shoulder ? `${form.shoulder} ${unit}` : '',
        waist: form.waist ? `${form.waist} ${unit}` : '',
        height: form.height || '',
      },
    });

    const lines = [
      'Hello Mz-Khandies Kollection Studio! Here are my custom fit measurements:',
      `• Name: ${form.name || 'Not provided'}`,
      form.piece ? `• Garment / Collection: ${form.piece}` : null,
      `• Unit: ${unit.toUpperCase()}`,
      form.chest ? `• Chest: ${form.chest} ${unit}` : null,
      form.shoulder ? `• Shoulder: ${form.shoulder} ${unit}` : null,
      form.waist ? `• Waist: ${form.waist} ${unit}` : null,
      form.height ? `• Height: ${form.height}` : null,
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[88] bg-black/60 backdrop-blur-xs flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="w-full max-w-lg h-full bg-[#F2EFEA] text-[#0D0C0B] flex flex-col justify-between shadow-2xl border-l border-[#0D0C0B]/15 overflow-y-auto overscroll-contain"
          >
            <div>
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#0D0C0B]/15 flex items-center justify-between sticky top-0 bg-[#F2EFEA] z-10">
                <div className="flex items-center gap-2.5">
                  <Ruler className="w-4 h-4" />
                  <div>
                    <h3 className="font-grotesque text-lg font-bold leading-none">
                      SIZE GUIDE &amp; CUSTOM FIT
                    </h3>
                    <p className="font-micro text-[9px] text-[#433F3A] mt-1">
                      READY-TO-WEAR · KAFTANS · CUSTOM AGBADA
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close size guide"
                  className="w-8 h-8 border border-[#0D0C0B]/30 flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Fit Notes + Unit Switcher */}
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[13px] text-[#3A3631] leading-relaxed">
                    <strong>TERRA</strong>, <strong>PIECES OF ME</strong>, and{' '}
                    <strong>UNFOLDING</strong> are designed with a relaxed, comfortable unisex fit.
                    For tailored Kaftans &amp; Agbadas, choose <strong>CUSTOM</strong> and share
                    your measurements below.
                  </p>

                  <div className="flex items-center border border-[#0D0C0B] flex-shrink-0">
                    {['in', 'cm'].map((u) => (
                      <button
                        key={u}
                        onClick={() => setUnit(u)}
                        className={`px-3 py-1.5 font-micro text-[10px] font-bold cursor-pointer ${
                          unit === u ? 'bg-[#0D0C0B] text-white' : 'bg-white text-[#0D0C0B]'
                        }`}
                      >
                        {u.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clean Architectural Table */}
                <div className="border border-[#0D0C0B]/20 bg-white overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#0D0C0B]/20 bg-[#EAE6DF] font-micro text-[9.5px] text-[#0D0C0B]">
                        <th className="py-2.5 px-3">SIZE</th>
                        <th className="py-2.5 px-3">CHEST ({unit})</th>
                        <th className="py-2.5 px-3">SHOULDER</th>
                        <th className="py-2.5 px-3">WAIST</th>
                        <th className="py-2.5 px-3">TOP LEN.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0D0C0B]/10 text-[12.5px]">
                      {SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td className="py-2.5 px-3 font-micro font-bold">{row.size}</td>
                          <td className="py-2.5 px-3">
                            {unit === 'in' ? row.chestIn : row.chestCm}
                          </td>
                          <td className="py-2.5 px-3">
                            {unit === 'in' ? row.shoulderIn : row.shoulderCm}
                          </td>
                          <td className="py-2.5 px-3">
                            {unit === 'in' ? row.waistIn : row.waistCm}
                          </td>
                          <td className="py-2.5 px-3">
                            {unit === 'in' ? row.lengthIn : row.lengthCm}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Quick Custom Measurement Submission via WhatsApp */}
                <form
                  onSubmit={handleSendMeasurements}
                  className="pt-5 border-t border-[#0D0C0B]/20 space-y-3.5"
                >
                  <div>
                    <p className="font-micro text-[10.5px] text-[#0D0C0B] font-bold">
                      SEND US YOUR MEASUREMENTS
                    </p>
                    <p className="text-[12px] text-[#433F3A] mt-0.5">
                      Share your measurements and our Accra tailors will make your outfit to fit you
                      perfectly.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                    />
                    <input
                      type="text"
                      placeholder="Garment (e.g. Teal Kaftan)"
                      value={form.piece}
                      onChange={(e) => setForm({ ...form, piece: e.target.value })}
                      className="h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      placeholder={`Chest (${unit})`}
                      value={form.chest}
                      onChange={(e) => setForm({ ...form, chest: e.target.value })}
                      className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs focus:outline-none focus:border-[#0D0C0B]"
                    />
                    <input
                      type="text"
                      placeholder={`Shoulder`}
                      value={form.shoulder}
                      onChange={(e) => setForm({ ...form, shoulder: e.target.value })}
                      className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs focus:outline-none focus:border-[#0D0C0B]"
                    />
                    <input
                      type="text"
                      placeholder={`Waist (${unit})`}
                      value={form.waist}
                      onChange={(e) => setForm({ ...form, waist: e.target.value })}
                      className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs focus:outline-none focus:border-[#0D0C0B]"
                    />
                    <input
                      type="text"
                      placeholder="Height (ft/cm)"
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs focus:outline-none focus:border-[#0D0C0B]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors font-micro text-[10.5px] font-bold cursor-pointer"
                  >
                    SEND MEASUREMENTS VIA WHATSAPP →
                  </button>
                </form>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
