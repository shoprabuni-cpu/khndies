import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, CheckCircle2, ArrowLeft, Lock, Truck } from 'lucide-react';
import { CURRENCIES, formatPrice, buildWhatsAppUrl } from '../data/showroomData';
import { recordStoreOrder, DEFAULT_SETTINGS } from '../lib/storeSync';

// Public key only — NEVER place a Paystack Secret Key (sk_*) in browser/frontend code!
const PAYSTACK_PUBLIC_KEY =
  import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ||
  'pk_test_a77f271d0cc1a4944e4dc083228e7d58ecd0ef05';

export default function CartDrawer({
  open,
  onClose,
  items,
  currency,
  settings = DEFAULT_SETTINGS,
  onCurrencyChange,
  onUpdateQty,
  onRemove,
  onClear,
  onOpenDeliveryInfo,
}) {
  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'receipt'
  const [deliveryId, setDeliveryId] = useState('accra');
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [payError, setPayError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const deliveryOptions = [
    {
      id: 'accra',
      label: 'Accra Delivery (Same / Next Day)',
      feeGHS: Number(settings?.delivery_accra_ghs ?? 50),
    },
    {
      id: 'ghana',
      label: 'Outside Accra (1–3 Days)',
      feeGHS: Number(settings?.delivery_ghana_ghs ?? 100),
    },
    {
      id: 'worldwide',
      label: 'Worldwide — DHL Express (4–7 Days)',
      feeGHS: Number(settings?.delivery_worldwide_ghs ?? 450),
    },
    { id: 'pickup', label: 'Pickup at Accra Studio', feeGHS: 0 },
  ];

  const subtotalGHS = items.reduce((sum, it) => sum + it.priceGHS * it.qty, 0);
  const selectedDelivery =
    deliveryOptions.find((d) => d.id === deliveryId) || deliveryOptions[0];
  const grandTotalGHS = subtotalGHS + selectedDelivery.feeGHS;

  const handleClose = () => {
    setPayError('');
    if (step === 'receipt') {
      setStep('bag');
      setReceipt(null);
    }
    onClose();
  };

  const handleWhatsAppCheckout = () => {
    const waRef = `MZK-WA-${Date.now().toString().slice(-6)}`;
    // Also record order into Supabase Admin Portal so studio tracks WhatsApp orders too
    recordStoreOrder({
      reference: waRef,
      customerName: customer.name?.trim() || 'WhatsApp Customer',
      customerEmail: customer.email?.trim() || null,
      customerPhone: customer.phone?.trim() || 'Via WhatsApp',
      deliveryMethod: selectedDelivery.label,
      deliveryAddress: customer.address?.trim() || null,
      items,
      subtotalGHS,
      deliveryFeeGHS: selectedDelivery.feeGHS,
      totalGHS: grandTotalGHS,
      paymentMethod: 'whatsapp',
      paymentStatus: 'pending',
    });

    const lines = [
      `Hello Mz-Khandies Kollection! I'd like to place an order (${waRef}):`,
      '',
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.name} — Size: ${it.size} × ${it.qty} (${formatPrice(
            it.priceGHS * it.qty,
            currency
          )})`
      ),
      '',
      `Subtotal: ${formatPrice(subtotalGHS, currency)}`,
      `Delivery: ${selectedDelivery.label} (${
        selectedDelivery.feeGHS === 0 ? 'FREE' : formatPrice(selectedDelivery.feeGHS, currency)
      })`,
      `Total: ${formatPrice(grandTotalGHS, currency)}`,
      customer.name ? `Name: ${customer.name}` : null,
      customer.phone ? `Phone: ${customer.phone}` : null,
      customer.address ? `Address: ${customer.address}` : null,
      '',
      `Please confirm my order and delivery.`,
    ].filter((l) => l !== null);
    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  };

  const handlePaystackPayment = (e) => {
    e.preventDefault();
    setPayError('');

    if (!window.PaystackPop) {
      setPayError(
        'Payment window is still loading. Please try again in a second or order on WhatsApp.'
      );
      return;
    }

    const orderItemsSnapshot = items.map((it) => ({ ...it }));
    const reference = `MZK-${Date.now()}`;

    const handler = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: customer.email.trim(),
      amount: Math.round(grandTotalGHS * 100), // Paystack Ghana processes in pesewas (GHS * 100)
      currency: 'GHS',
      ref: reference,
      channels: ['mobile_money', 'card', 'bank_transfer'],
      metadata: {
        custom_fields: [
          { display_name: 'Customer Name', variable_name: 'customer_name', value: customer.name },
          { display_name: 'Phone / WhatsApp', variable_name: 'phone', value: customer.phone },
          { display_name: 'Delivery Option', variable_name: 'delivery', value: selectedDelivery.label },
          {
            display_name: 'Delivery Address',
            variable_name: 'address',
            value: customer.address || 'Studio Pickup',
          },
          {
            display_name: 'Items',
            variable_name: 'items',
            value: orderItemsSnapshot
              .map((it) => `${it.name} (${it.size}) x${it.qty}`)
              .join(' | '),
          },
        ],
      },
      callback: (response) => {
        const orderRecord = {
          reference: response.reference,
          customerName: customer.name.trim(),
          customerEmail: customer.email.trim(),
          customerPhone: customer.phone.trim(),
          deliveryMethod: selectedDelivery.label,
          deliveryAddress: customer.address.trim() || 'Studio Pickup',
          items: orderItemsSnapshot,
          subtotalGHS,
          deliveryFeeGHS: selectedDelivery.feeGHS,
          totalGHS: grandTotalGHS,
          paymentMethod: 'paystack',
          paymentStatus: 'paid',
        };
        recordStoreOrder(orderRecord);

        setReceipt({
          reference: response.reference,
          totalGHS: grandTotalGHS,
          delivery: selectedDelivery.label,
          customer: { ...customer },
          items: orderItemsSnapshot,
        });
        onClear();
        setStep('receipt');
      },
      onClose: () => {
        // User closed Paystack window before paying — keep form state intact
      },
    });

    handler.openIframe();
  };

  const buildReceiptWhatsApp = () => {
    if (!receipt) return '#';
    const lines = [
      `Hello Mz-Khandies Kollection! I just completed payment on your store:`,
      `• Payment Ref: ${receipt.reference}`,
      `• Name: ${receipt.customer.name}`,
      `• Phone: ${receipt.customer.phone}`,
      `• Delivery: ${receipt.delivery}`,
      receipt.customer.address ? `• Address: ${receipt.customer.address}` : null,
      '',
      ...receipt.items.map((it, i) => `${i + 1}. ${it.name} — Size ${it.size} × ${it.qty}`),
      '',
      `Total Paid: GHS ${receipt.totalGHS.toLocaleString('en-US')}`,
    ].filter(Boolean);
    return buildWhatsAppUrl(lines.join('\n'));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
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
            <div className="px-6 py-4 border-b border-[#11100F]/12 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' ? (
                  <button
                    onClick={() => setStep('bag')}
                    aria-label="Back to bag"
                    className="w-8 h-8 border border-[#11100F]/25 flex items-center justify-center hover:bg-[#11100F] hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                ) : (
                  <img
                    src="/assets/brand/footprints-dark.svg"
                    alt=""
                    nopin="nopin"
                    data-pin-nopin="true"
                    className="w-5 h-5"
                  />
                )}
                <div>
                  <h3 className="font-grotesque text-lg font-semibold leading-none">
                    {step === 'checkout'
                      ? 'CHECKOUT'
                      : step === 'receipt'
                      ? 'ORDER CONFIRMED'
                      : 'YOUR BAG'}
                  </h3>
                  <p className="font-micro text-[8.5px] text-[#433F3A] mt-1">
                    MZ-KHANDIES KOLLECTION
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                aria-label="Close bag"
                className="w-8 h-8 border border-[#11100F]/25 flex items-center justify-center hover:bg-[#11100F] hover:text-[#EFECE7] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Currency Strip (hidden during receipt) */}
            {step !== 'receipt' && (
              <div className="px-6 py-2.5 border-b border-[#11100F]/10 flex items-center justify-between">
                <span className="font-micro text-[8.5px] text-[#433F3A]">CURRENCY</span>
                <div className="flex items-center gap-3 font-micro text-[9px]">
                  {Object.keys(CURRENCIES).map((code) => (
                    <button
                      key={code}
                      onClick={() => onCurrencyChange(code)}
                      className={`cursor-pointer pb-0.5 ${
                        currency === code
                          ? 'text-[#11100F] font-bold border-b border-[#11100F]'
                          : 'text-[#433F3A] hover:text-[#11100F]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Main Scrollable Body */}
            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-5"
            >
              {step === 'receipt' && receipt ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-6">
                  <CheckCircle2 className="w-12 h-12 text-[#11100F] mb-4" />
                  <h4 className="font-grotesque text-2xl font-bold">Payment Successful!</h4>
                  <p className="text-xs text-[#433F3A] mt-2 max-w-xs leading-relaxed">
                    Thank you, <strong>{receipt.customer.name}</strong>. Your order with
                    Mz-Khandies Kollection is confirmed.
                  </p>

                  <div className="w-full mt-5 bg-white border border-[#0D0C0B]/15 p-4 text-left space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#433F3A]">Reference</span>
                      <span className="font-micro text-[10px] font-bold">{receipt.reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#433F3A]">Total Paid</span>
                      <span className="font-micro text-[11px] font-bold">
                        GHS {receipt.totalGHS.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#433F3A]">Delivery</span>
                      <span className="text-right font-medium">{receipt.delivery}</span>
                    </div>
                  </div>

                  <a
                    href={buildReceiptWhatsApp()}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 w-full h-11 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors font-micro text-[10px] font-bold flex items-center justify-center"
                  >
                    SEND ORDER RECEIPT ON WHATSAPP →
                  </a>

                  <button
                    onClick={handleClose}
                    className="mt-2.5 w-full h-10 border border-[#0D0C0B]/35 font-micro text-[9.5px] font-bold cursor-pointer hover:bg-[#0D0C0B] hover:text-white transition-colors"
                  >
                    CONTINUE SHOPPING
                  </button>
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
              ) : step === 'bag' ? (
                <div className="divide-y divide-[#11100F]/10">
                  {items.map((item) => (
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
                            <p className="font-micro text-[8.5px] text-[#433F3A]">{item.category}</p>
                            <h4 className="text-[13px] font-medium leading-snug mt-0.5">
                              {item.name}
                            </h4>
                            <p className="font-micro text-[9px] text-[#433F3A] mt-0.5">
                              SIZE {item.size}
                            </p>
                          </div>
                          <button
                            onClick={() => onRemove(item.id, item.size)}
                            aria-label="Remove item"
                            className="text-[#433F3A] hover:text-[#B92828] transition-colors cursor-pointer"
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
                            <span className="w-8 text-center font-micro text-[10px]">
                              {item.qty}
                            </span>
                            <button
                              onClick={() => onUpdateQty(item.id, item.size, 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#11100F] hover:text-white transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-micro text-[11px] font-bold">
                            {formatPrice(item.priceGHS * item.qty, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* STEP 2: DELIVERY & PAYSTACK MOMO/CARD FORM */
                <form id="mzk-checkout-form" onSubmit={handlePaystackPayment} className="space-y-4">
                  <div>
                    <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      placeholder="Ama Mensah"
                      className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                        EMAIL FOR RECEIPT *
                      </label>
                      <input
                        type="email"
                        required
                        value={customer.email}
                        onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                        placeholder="you@email.com"
                        className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                      />
                    </div>
                    <div>
                      <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                        PHONE / WHATSAPP *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        placeholder="+233 54 000 0000"
                        className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-micro text-[9px] text-[#433F3A] mb-1.5">
                      DELIVERY METHOD
                    </label>
                    <div className="space-y-1.5">
                      {deliveryOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryId(opt.id)}
                          className={`w-full px-3 py-2.5 border text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                            deliveryId === opt.id
                              ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                              : 'bg-white border-[#0D0C0B]/25 text-[#0D0C0B] hover:border-[#0D0C0B]'
                          }`}
                        >
                          <span className="font-medium">{opt.label}</span>
                          <span className="font-micro text-[9.5px] font-bold whitespace-nowrap">
                            {opt.feeGHS === 0 ? 'FREE' : formatPrice(opt.feeGHS, currency)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {deliveryId !== 'pickup' && (
                    <div>
                      <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                        DELIVERY ADDRESS / LANDMARK *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={customer.address}
                        onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                        placeholder="East Legon, Accra (or full international address)..."
                        className="w-full px-3 py-2 bg-white border border-[#0D0C0B]/30 text-sm focus:outline-none focus:border-[#0D0C0B]"
                      />
                    </div>
                  )}

                  {payError && (
                    <p className="text-xs text-[#B92828] bg-[#B92828]/10 border border-[#B92828]/30 px-3 py-2">
                      {payError}
                    </p>
                  )}

                  <p className="text-[11px] text-[#433F3A] leading-relaxed">
                    Payments are securely processed in <strong>GHS</strong> via MTN MoMo, Telecel
                    Cash, AirtelTigo Money, or Visa / Mastercard.
                  </p>
                </form>
              )}
            </div>

            {/* Footer Checkout Actions */}
            {items.length > 0 && step !== 'receipt' && (
              <div className="p-6 border-t border-[#11100F]/12 space-y-2.5 bg-[#EFECE7]">
                {step === 'bag' ? (
                  <>
                    <div className="flex items-center justify-between pb-1">
                      <span className="font-micro text-[9.5px] text-[#433F3A]">SUBTOTAL</span>
                      <span className="font-micro text-base font-bold">
                        {formatPrice(subtotalGHS, currency)}
                      </span>
                    </div>

                    <button
                      onClick={() => setStep('checkout')}
                      className="w-full h-11 bg-[#11100F] text-[#EFECE7] hover:bg-[#B92828] transition-colors font-micro text-[10px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>PAY NOW (MOMO / CARD) →</span>
                    </button>

                    <button
                      onClick={handleWhatsAppCheckout}
                      className="w-full h-10 border border-[#11100F] text-[#11100F] hover:bg-[#11100F] hover:text-[#EFECE7] transition-colors font-micro text-[9.5px] font-bold cursor-pointer"
                    >
                      ORDER ON WHATSAPP INSTEAD
                    </button>

                    {onOpenDeliveryInfo && (
                      <button
                        onClick={onOpenDeliveryInfo}
                        className="w-full pt-1 flex items-center justify-center gap-1.5 font-micro text-[9px] text-[#433F3A] hover:text-[#0D0C0B] cursor-pointer"
                      >
                        <Truck className="w-3 h-3" />
                        <span>DELIVERY, CUSTOM TAILORING &amp; RETURNS INFO</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="space-y-1 pb-2 text-xs">
                      <div className="flex justify-between text-[#433F3A]">
                        <span>Subtotal</span>
                        <span>{formatPrice(subtotalGHS, currency)}</span>
                      </div>
                      <div className="flex justify-between text-[#433F3A]">
                        <span>Delivery</span>
                        <span>
                          {selectedDelivery.feeGHS === 0
                            ? 'FREE'
                            : formatPrice(selectedDelivery.feeGHS, currency)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-[#0D0C0B]/15 font-micro text-sm font-bold text-[#0D0C0B]">
                        <span>TOTAL</span>
                        <span>
                          {formatPrice(grandTotalGHS, currency)}
                          {currency !== 'GHS' ? ` (GHS ${grandTotalGHS.toLocaleString('en-US')})` : ''}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      form="mzk-checkout-form"
                      className="w-full h-12 bg-[#11100F] text-[#EFECE7] hover:bg-[#B92828] transition-colors font-micro text-[10.5px] font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>PAY GHS {grandTotalGHS.toLocaleString('en-US')} NOW</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleWhatsAppCheckout}
                      className="w-full h-9 border border-[#0D0C0B]/40 text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white transition-colors font-micro text-[9px] font-bold cursor-pointer"
                    >
                      OR SEND THIS ORDER ON WHATSAPP
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
