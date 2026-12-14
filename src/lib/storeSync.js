import { supabase } from './supabase';
import {
  BRAND,
  CURRENCIES,
  LOOKBOOK_LOOKS,
  RAIL_ITEMS,
  AGBADA_ITEMS,
  KAFTAN_ITEMS,
  HEADWEAR_PEDESTAL,
  STREETWEAR_DROPS,
  RESORT_MORPH_SETS,
  RESORT_EDITS,
  SIGNATURE_STYLING,
  STUDIO_REELS,
  applyLiveSettings,
} from '../data/showroomData';

export const DEFAULT_SETTINGS = {
  brand_name: BRAND.name,
  whatsapp_number: BRAND.whatsappNumber,
  phone_primary: BRAND.phonePrimary,
  phone_secondary: BRAND.phoneSecondary,
  email: BRAND.email,
  delivery_accra_ghs: 50,
  delivery_ghana_ghs: 100,
  delivery_worldwide_ghs: 450,
  rate_usd: CURRENCIES.USD.rate,
  rate_gbp: CURRENCIES.GBP.rate,
  rate_eur: CURRENCIES.EUR.rate,
  announcement_text: '',
};

export const DEFAULT_CATALOG = {
  lookbook: LOOKBOOK_LOOKS,
  rail: RAIL_ITEMS,
  agbada: AGBADA_ITEMS,
  kaftan: KAFTAN_ITEMS,
  headwear: HEADWEAR_PEDESTAL,
  streetwear: STREETWEAR_DROPS,
  resort: [...RESORT_MORPH_SETS, ...RESORT_EDITS],
  styling: SIGNATURE_STYLING,
  reels: STUDIO_REELS,
};

function mapProductRowsToCatalog(rows) {
  if (!rows || rows.length === 0) return DEFAULT_CATALOG;

  const bySection = {
    rail: [],
    agbada: [],
    kaftan: [],
    headwear: [],
    streetwear: [],
    resort: [],
    styling: [],
  };

  for (const r of rows) {
    if (!bySection[r.section]) continue;
    const soldOut = new Set(r.sold_out_sizes || []);
    const availableSizes = (r.sizes || ['S', 'M', 'L', 'XL']).filter((s) => !soldOut.has(s));

    if (r.section === 'rail') {
      bySection.rail.push({
        id: r.id,
        collection: r.collection || 'MZ-KHANDIES',
        name: r.name,
        subtitle: r.subtitle || '',
        priceGHS: r.price_ghs ?? 1500,
        sizes: availableSizes.length ? availableSizes : ['CUSTOM'],
        soldOutSizes: r.sold_out_sizes || [],
        railImage: r.image_url,
        editorialImage: r.secondary_image_url || r.image_url,
        detailImage: r.detail_image_url || r.secondary_image_url || r.image_url,
        description: r.description || '',
        fabric: r.fabric || '',
      });
    } else if (r.section === 'agbada') {
      bySection.agbada.push({
        id: r.id,
        code: r.code || String(bySection.agbada.length + 1).padStart(2, '0'),
        category: 'AGBADA',
        name: r.name,
        palette: r.palette || '',
        motif: r.subtitle || '',
        image: r.image_url,
        sideImage: r.secondary_image_url || undefined,
        story: r.description || '',
      });
    } else if (r.section === 'kaftan') {
      bySection.kaftan.push({
        id: r.id,
        code: r.code || String(bySection.kaftan.length + 1).padStart(2, '0'),
        category: 'KAFTAN',
        name: r.name,
        silhouette: r.subtitle || 'Tailored Kaftan',
        palette: r.palette || '',
        image: r.image_url,
        story: r.description || '',
      });
    } else if (r.section === 'headwear') {
      bySection.headwear.push({
        id: r.id,
        shortLabel: r.short_label || r.name.slice(0, 12).toUpperCase(),
        name: r.name,
        style: r.subtitle || 'Signature Headwear',
        colorHex: r.color_hex || '#181818',
        priceGHS: r.price_ghs ?? 150,
        image: r.image_url,
      });
    } else if (r.section === 'streetwear') {
      bySection.streetwear.push({
        id: r.id,
        name: r.name,
        category: r.subtitle || 'Streetwear',
        priceGHS: r.price_ghs ?? 950,
        sizes: availableSizes.length ? availableSizes : ['CUSTOM'],
        soldOutSizes: r.sold_out_sizes || [],
        image: r.image_url,
      });
    } else if (r.section === 'resort') {
      bySection.resort.push({
        id: r.id,
        shortLabel: r.short_label || r.name.slice(0, 12).toUpperCase(),
        name: r.name,
        subtitle: r.subtitle || 'Two-Piece Set',
        priceGHS: r.price_ghs ?? 900,
        sizes: availableSizes.length ? availableSizes : ['CUSTOM'],
        soldOutSizes: r.sold_out_sizes || [],
        image: r.image_url,
        flatlay: r.secondary_image_url || undefined,
      });
    } else if (r.section === 'styling') {
      bySection.styling.push({
        id: r.id,
        name: r.name,
        subtitle: r.subtitle || '',
        priceGHS: r.price_ghs ?? 1200,
        sizes: availableSizes.length ? availableSizes : ['S', 'M', 'L', 'XL'],
        image: r.image_url,
        btsVideo: r.secondary_image_url || SIGNATURE_STYLING.btsVideo,
      });
    }
  }

  return {
    rail: bySection.rail.length ? bySection.rail : DEFAULT_CATALOG.rail,
    agbada: bySection.agbada.length ? bySection.agbada : DEFAULT_CATALOG.agbada,
    kaftan: bySection.kaftan.length ? bySection.kaftan : DEFAULT_CATALOG.kaftan,
    headwear: bySection.headwear.length ? bySection.headwear : DEFAULT_CATALOG.headwear,
    streetwear: bySection.streetwear.length ? bySection.streetwear : DEFAULT_CATALOG.streetwear,
    resort: bySection.resort.length ? bySection.resort : DEFAULT_CATALOG.resort,
    styling: bySection.styling[0] || DEFAULT_CATALOG.styling,
  };
}

function mapLookbookRows(rows) {
  if (!rows || rows.length === 0) return LOOKBOOK_LOOKS;
  return rows.map((r, idx) => ({
    id: r.id,
    number: r.number || String(idx + 1).padStart(2, '0'),
    collectionKey: r.collection_key || 'collection',
    collectionTitle: r.collection_title,
    subtitle: r.subtitle || '',
    moodBg: r.mood_bg || '#EFECE7',
    story: r.story || '',
    mainImage: r.main_image,
    gallery:
      Array.isArray(r.gallery) && r.gallery.length
        ? r.gallery
        : [{ label: '01 FRONT', src: r.main_image }],
    pieces: Array.isArray(r.pieces) ? r.pieces : [],
  }));
}

function mapReelRows(rows) {
  if (!rows || rows.length === 0) return STUDIO_REELS;
  return rows.map((r) => ({
    id: r.id,
    tag: r.tag || 'IN THE STUDIO',
    title: r.title,
    caption: r.caption || '',
    video: r.video_url,
    ctaLabel: r.cta_label || 'SHOP NOW',
    ctaHref: r.cta_href || '#lookbook',
    whatsappText: r.whatsapp_text || undefined,
  }));
}

/**
 * Fetches live active products, lookbook looks, studio reels, and settings from Supabase.
 * Falls back gracefully to local defaults if offline.
 */
export async function fetchLiveStoreData() {
  try {
    const [
      { data: products, error: pErr },
      { data: settingsRow, error: sErr },
      { data: looks, error: lErr },
      { data: reels, error: rErr },
    ] = await Promise.all([
      supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('lookbook_looks')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('studio_reels')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]);

    const mappedProducts =
      !pErr && products?.length ? mapProductRowsToCatalog(products) : DEFAULT_CATALOG;

    const resolvedSettings =
      !sErr && settingsRow ? { ...DEFAULT_SETTINGS, ...settingsRow } : DEFAULT_SETTINGS;
    applyLiveSettings(resolvedSettings);

    return {
      catalog: {
        ...mappedProducts,
        lookbook: !lErr && looks?.length ? mapLookbookRows(looks) : LOOKBOOK_LOOKS,
        reels: !rErr && reels?.length ? mapReelRows(reels) : STUDIO_REELS,
      },
      settings: resolvedSettings,
    };
  } catch {
    return { catalog: DEFAULT_CATALOG, settings: DEFAULT_SETTINGS };
  }
}

/**
 * Records a completed Paystack or WhatsApp order into Supabase public.orders
 * and triggers an instant Resend email alert via Supabase Edge Function.
 */
export async function recordStoreOrder(order) {
  try {
    const { error } = await supabase.from('orders').insert({
      reference: order.reference,
      customer_name: order.customerName,
      customer_email: order.customerEmail || null,
      customer_phone: order.customerPhone,
      delivery_method: order.deliveryMethod,
      delivery_address: order.deliveryAddress || null,
      items: order.items || [],
      subtotal_ghs: Math.max(0, Math.round(order.subtotalGHS || 0)),
      delivery_fee_ghs: Math.max(0, Math.round(order.deliveryFeeGHS || 0)),
      total_ghs: Math.max(0, Math.round(order.totalGHS || 0)),
      payment_method: order.paymentMethod || 'paystack',
      payment_status: order.paymentStatus || 'pending',
      order_status: 'new',
      notes: order.notes || null,
    });
    if (error) {
      console.warn('Order save warning:', error.message);
      return false;
    }

    // Fire Resend email notification asynchronously (never blocks checkout UX)
    supabase.functions
      .invoke('send-order-email', {
        body: { type: 'order', reference: order.reference },
      })
      .catch(() => {});

    return true;
  } catch (err) {
    console.warn('Order save error:', err);
    return false;
  }
}

/**
 * Records a Custom Fit (Agbada / Kaftan) or Size Guide measurement submission into public.custom_orders
 * and triggers an instant Resend studio alert email.
 */
export async function recordCustomOrder(req) {
  try {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : undefined;

    const { error } = await supabase.from('custom_orders').insert({
      ...(id ? { id } : {}),
      request_type: req.requestType || 'agbada',
      design_code: req.designCode || null,
      design_name: req.designName,
      design_image: req.designImage || null,
      client_name: req.clientName,
      client_phone: req.clientPhone || null,
      preferred_color: req.preferredColor || null,
      event_date: req.eventDate || null,
      measurements: req.measurements || {},
      notes: req.notes || null,
      status: 'new',
      deposit_paid_ghs: 0,
    });
    if (error) {
      console.warn('Custom order save warning:', error.message);
      return false;
    }

    if (id) {
      supabase.functions
        .invoke('send-order-email', {
          body: { type: 'custom_order', id },
        })
        .catch(() => {});
    }

    return true;
  } catch (err) {
    console.warn('Custom order save error:', err);
    return false;
  }
}

/**
 * Sends a test Resend notification email to the signed-in studio admin.
 */
export async function sendTestNotificationEmail() {
  const { data, error } = await supabase.functions.invoke('send-order-email', {
    body: { type: 'test' },
  });
  if (error) throw error;
  return data;
}

/**
 * Uploads an image/video file from the Admin Portal to Supabase Storage (`product-media`)
 * and returns its public CDN URL.
 */
export async function uploadProductMedia(file, folder = 'uploads') {
  const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('product-media').upload(safeName, file, {
    cacheControl: '31536000',
    upsert: true,
  });

  if (error) throw error;

  const { data } = supabase.storage.from('product-media').getPublicUrl(safeName);
  return data.publicUrl;
}
