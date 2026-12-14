import React, { useState } from 'react';
import { Plus, Upload, Eye, EyeOff, Trash2, X, Check, Film, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadProductMedia } from '../../lib/storeSync';
import { compressImageToWebp } from '../../lib/mediaTools';

/**
 * Lookbook Manager Panel (Top 3D Stage Looks)
 * Lets Mz-Khandies add/edit Looks, upload main + angle photos/video,
 * and pair any 2 ready-to-wear products from her catalogue underneath "Shop This Look".
 */
export function LookbookManager({ looks, setLooks, products, onToast }) {
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState('');
  const [saving, setSaving] = useState(false);

  const shoppableProducts = products.filter((p) => !p.is_custom_only && p.price_ghs != null);

  const openNew = () => {
    const nextNum = String(looks.length + 1).padStart(2, '0');
    setEditing({
      _isNew: true,
      id: '',
      number: nextNum,
      collection_key: 'new-drop',
      collection_title: 'NEW COLLECTION',
      subtitle: 'TWO PIECES · MADE TO PAIR',
      mood_bg: '#EFECE7',
      story: '',
      main_image: '',
      gallery: [{ label: '01 FRONT', src: '' }],
      pieces: [],
      is_active: true,
      sort_order: looks.length + 1,
    });
  };

  const handleUploadLookMedia = async (file, target) => {
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    setBusy(isVideo ? 'Uploading video...' : 'Uploading photo...');
    try {
      const ready = isVideo ? file : await compressImageToWebp(file, 1400);
      const url = await uploadProductMedia(ready, 'lookbook');

      if (target === 'main') {
        const nextGallery = [...(editing.gallery || [])];
        if (nextGallery.length === 0) nextGallery.push({ label: '01 FRONT', src: url });
        else nextGallery[0] = { ...nextGallery[0], src: url };
        setEditing((prev) => ({ ...prev, main_image: url, gallery: nextGallery }));
      } else if (typeof target === 'number') {
        const nextGallery = [...(editing.gallery || [])];
        while (nextGallery.length <= target) {
          nextGallery.push({ label: `0${nextGallery.length + 1} VIEW`, src: '' });
        }
        nextGallery[target] = {
          ...nextGallery[target],
          src: url,
          ...(isVideo ? { isVideo: true, label: `0${target + 1} VIDEO ▶` } : { isVideo: false }),
        };
        setEditing((prev) => ({ ...prev, gallery: nextGallery }));
      }
      onToast?.('Media uploaded!');
    } catch (err) {
      onToast?.(`Upload failed: ${err.message}`);
    } finally {
      setBusy('');
    }
  };

  const setPairedPiece = (slotIdx, productId) => {
    const prod = shoppableProducts.find((p) => p.id === productId);
    const nextPieces = [...(editing.pieces || [])];
    if (!prod) {
      nextPieces.splice(slotIdx, 1);
    } else {
      nextPieces[slotIdx] = {
        id: prod.id,
        name: prod.name,
        category: prod.subtitle || prod.collection || 'Ready-to-Wear',
        priceGHS: prod.price_ghs,
        sizes: prod.sizes || ['S', 'M', 'L', 'XL'],
        cutout: prod.image_url,
      };
    }
    setEditing({ ...editing, pieces: nextPieces.filter(Boolean) });
  };

  const handleSaveLook = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const slugKey = (editing.collection_title || 'look')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const id = editing.id?.trim() || `look-${slugKey}-${Date.now().toString().slice(-4)}`;
      const cleanGallery = (editing.gallery || []).filter((g) => g.src?.trim());
      if (cleanGallery.length === 0 && editing.main_image) {
        cleanGallery.push({ label: '01 FRONT', src: editing.main_image });
      }

      const row = {
        id,
        number: editing.number || String(looks.length + 1).padStart(2, '0'),
        collection_key: slugKey || 'collection',
        collection_title: editing.collection_title.trim().toUpperCase(),
        subtitle: editing.subtitle || '',
        mood_bg: editing.mood_bg || '#EFECE7',
        story: editing.story || '',
        main_image: editing.main_image.trim(),
        gallery: cleanGallery,
        pieces: editing.pieces || [],
        is_active: Boolean(editing.is_active),
        sort_order: Number(editing.sort_order || 0),
      };

      const { data, error } = editing._isNew
        ? await supabase.from('lookbook_looks').insert(row).select().single()
        : await supabase.from('lookbook_looks').update(row).eq('id', editing.id).select().single();

      if (error) {
        onToast?.(`Save error: ${error.message}`);
      } else if (data) {
        setLooks((prev) =>
          editing._isNew ? [...prev, data] : prev.map((l) => (l.id === data.id ? data : l))
        );
        setEditing(null);
        onToast?.(editing._isNew ? 'Look added to homepage!' : 'Look updated live!');
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (lk) => {
    const next = !lk.is_active;
    const { error } = await supabase
      .from('lookbook_looks')
      .update({ is_active: next })
      .eq('id', lk.id);
    if (!error) {
      setLooks((prev) => prev.map((l) => (l.id === lk.id ? { ...l, is_active: next } : l)));
      onToast?.(next ? 'Look visible on homepage' : 'Look hidden');
    }
  };

  const deleteLook = async (lk) => {
    if (!window.confirm(`Remove Look ${lk.number} (${lk.collection_title})?`)) return;
    const { error } = await supabase.from('lookbook_looks').delete().eq('id', lk.id);
    if (!error) {
      setLooks((prev) => prev.filter((l) => l.id !== lk.id));
      onToast?.('Look deleted');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-grotesque text-2xl sm:text-3xl font-bold">
            Homepage Lookbook ({looks.length})
          </h2>
          <p className="text-xs text-[#433F3A]">
            Manage the top 3D runway looks, their angle photos/videos, and the 2 paired outfits
            below each look.
          </p>
        </div>
        <button
          onClick={openNew}
          className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ADD NEW LOOK</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {looks.map((lk) => (
          <div
            key={lk.id}
            className={`bg-white border p-4 flex flex-col justify-between gap-3 ${
              lk.is_active ? 'border-[#0D0C0B]/15' : 'border-[#B92828]/40 opacity-70'
            }`}
          >
            <div className="flex gap-3.5">
              <img
                src={lk.main_image}
                alt={lk.collection_title}
                className="w-20 h-28 object-cover object-top bg-[#181715] flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span className="font-micro text-[8.5px] text-[#B92828] font-bold">
                  LOOK {lk.number}
                </span>
                <h3 className="font-grotesque text-base font-bold leading-snug mt-0.5">
                  {lk.collection_title}
                </h3>
                <p className="font-micro text-[8.5px] text-[#433F3A] mt-0.5 truncate">
                  {lk.subtitle}
                </p>
                <p className="text-[11px] text-[#433F3A] mt-1.5">
                  {(lk.pieces || []).length} paired pieces · {(lk.gallery || []).length} views
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[#0D0C0B]/10">
              <button
                onClick={() => setEditing({ ...lk, _isNew: false })}
                className="flex-1 h-8 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9px] font-bold cursor-pointer"
              >
                EDIT LOOK &amp; PIECES
              </button>
              <button
                onClick={() => toggleActive(lk)}
                className="w-8 h-8 border border-[#0D0C0B]/30 flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white cursor-pointer"
              >
                {lk.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => deleteLook(lk)}
                className="w-8 h-8 border border-[#0D0C0B]/30 text-[#433F3A] hover:text-[#B92828] flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Look Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveLook}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#F2EFEA] border border-[#0D0C0B]/20 shadow-2xl overflow-hidden max-h-[94vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-[#0D0C0B]/15 bg-white flex items-center justify-between">
              <h3 className="font-grotesque text-xl font-bold">
                {editing._isNew ? 'Add New Lookbook Slide' : `Edit Look ${editing.number}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 border border-[#0D0C0B]/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-sm">
              {busy && (
                <div className="bg-[#0D0C0B] text-white px-4 py-2.5 flex items-center gap-2 font-micro text-[9.5px]">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#FF6B6B]" />
                  <span>{busy}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    LOOK NO.
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.number}
                    onChange={(e) => setEditing({ ...editing, number: e.target.value })}
                    placeholder="07"
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    COLLECTION TITLE *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.collection_title}
                    onChange={(e) => setEditing({ ...editing, collection_title: e.target.value })}
                    placeholder="PIECES OF ME / TERRA / NEW DROP"
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    SUBTITLE
                  </label>
                  <input
                    type="text"
                    value={editing.subtitle || ''}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    BACKGROUND TONE
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editing.mood_bg || '#EFECE7'}
                      onChange={(e) => setEditing({ ...editing, mood_bg: e.target.value })}
                      className="w-10 h-10 border border-[#0D0C0B]/30 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={editing.mood_bg || '#EFECE7'}
                      onChange={(e) => setEditing({ ...editing, mood_bg: e.target.value })}
                      className="flex-1 h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">STORY</label>
                <textarea
                  rows={2}
                  value={editing.story || ''}
                  onChange={(e) => setEditing({ ...editing, story: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#0D0C0B]/30 text-xs"
                />
              </div>

              {/* Model Photos (Main + Angle 2 + Angle 3 / Video) */}
              <div className="bg-white border border-[#0D0C0B]/15 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-micro text-[8.5px] font-bold">
                    MAIN MODEL PHOTO (2:3 PORTRAIT) *
                  </span>
                  <label className="h-8 px-3 bg-[#0D0C0B] text-white font-micro text-[8.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>UPLOAD PHOTO</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadLookMedia(e.target.files?.[0], 'main')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={editing.main_image}
                  onChange={(e) => setEditing({ ...editing, main_image: e.target.value })}
                  className="w-full h-9 px-2.5 bg-[#F6F4EF] border border-[#0D0C0B]/20 text-xs"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#0D0C0B]/10">
                  {[1, 2].map((idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-micro text-[8px] text-[#433F3A]">
                          ANGLE {idx + 1} {idx === 2 ? '(PHOTO OR VIDEO)' : '(OPTIONAL)'}
                        </span>
                        <label className="font-micro text-[8px] underline cursor-pointer">
                          UPLOAD
                          <input
                            type="file"
                            accept={idx === 2 ? 'image/*,video/mp4,video/webm' : 'image/*'}
                            className="hidden"
                            onChange={(e) => handleUploadLookMedia(e.target.files?.[0], idx)}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={editing.gallery?.[idx]?.src || ''}
                        onChange={(e) => {
                          const next = [...(editing.gallery || [])];
                          while (next.length <= idx) {
                            next.push({ label: `0${next.length + 1} VIEW`, src: '' });
                          }
                          next[idx] = { ...next[idx], src: e.target.value };
                          setEditing({ ...editing, gallery: next });
                        }}
                        placeholder="Optional photo/video URL"
                        className="w-full h-8 px-2 bg-[#F6F4EF] border border-[#0D0C0B]/20 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Pick 2 Shoppable Products From Live Catalogue */}
              <div className="bg-white border border-[#0D0C0B]/15 p-3.5 space-y-2.5">
                <p className="font-micro text-[8.5px] font-bold">
                  PAIRED OUTFIT PIECES (SHOWN UNDER "SHOP THIS LOOK")
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[0, 1].map((slot) => (
                    <div key={slot}>
                      <label className="block font-micro text-[8px] text-[#433F3A] mb-1">
                        PIECE {slot + 1}
                      </label>
                      <select
                        value={editing.pieces?.[slot]?.id || ''}
                        onChange={(e) => setPairedPiece(slot, e.target.value)}
                        className="w-full h-9 px-2 bg-[#F6F4EF] border border-[#0D0C0B]/25 text-xs"
                      >
                        <option value="">
                          {editing.pieces?.[slot]?.name
                            ? `Current: ${editing.pieces[slot].name}`
                            : '— Pick a product —'}
                        </option>
                        {shoppableProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (GHS {p.price_ghs})
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#0D0C0B]/15 bg-white flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 px-4 border border-[#0D0C0B]/30 font-micro text-[9.5px] font-bold cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={saving || Boolean(busy)}
                className="h-10 px-6 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'SAVING...' : 'SAVE LOOK LIVE'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/**
 * In Motion Videos Manager Panel
 * Upload vertical .mp4 studio/client videos straight from a phone and manage CTAs.
 */
export function VideosManager({ reels, setReels, onToast }) {
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing({
      _isNew: true,
      id: '',
      tag: 'IN THE STUDIO',
      title: '',
      caption: '',
      video_url: '',
      cta_label: 'SHOP THIS LOOK',
      cta_href: '#the-rail',
      whatsapp_text: '',
      is_active: true,
      sort_order: reels.length + 1,
    });
  };

  const handleUploadVideo = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductMedia(file, 'videos');
      setEditing((prev) => ({ ...prev, video_url: url }));
      onToast?.('Video uploaded!');
    } catch (err) {
      onToast?.(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const id =
        editing.id?.trim() ||
        `reel-${editing.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

      const row = {
        id,
        tag: (editing.tag || 'IN THE STUDIO').toUpperCase(),
        title: editing.title.trim(),
        caption: editing.caption || '',
        video_url: editing.video_url.trim(),
        cta_label: (editing.cta_label || 'SHOP NOW').toUpperCase(),
        cta_href: editing.whatsapp_text?.trim() ? null : editing.cta_href || '#lookbook',
        whatsapp_text: editing.whatsapp_text?.trim() || null,
        is_active: Boolean(editing.is_active),
        sort_order: Number(editing.sort_order || 0),
      };

      const { data, error } = editing._isNew
        ? await supabase.from('studio_reels').insert(row).select().single()
        : await supabase.from('studio_reels').update(row).eq('id', editing.id).select().single();

      if (error) {
        onToast?.(`Save error: ${error.message}`);
      } else if (data) {
        setReels((prev) =>
          editing._isNew ? [...prev, data] : prev.map((r) => (r.id === data.id ? data : r))
        );
        setEditing(null);
        onToast?.(editing._isNew ? 'Video published live!' : 'Video updated live!');
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (r) => {
    const next = !r.is_active;
    const { error } = await supabase
      .from('studio_reels')
      .update({ is_active: next })
      .eq('id', r.id);
    if (!error) {
      setReels((prev) => prev.map((x) => (x.id === r.id ? { ...x, is_active: next } : x)));
      onToast?.(next ? 'Video visible on store' : 'Video hidden');
    }
  };

  const deleteReel = async (r) => {
    if (!window.confirm(`Delete video "${r.title}"?`)) return;
    const { error } = await supabase.from('studio_reels').delete().eq('id', r.id);
    if (!error) {
      setReels((prev) => prev.filter((x) => x.id !== r.id));
      onToast?.('Video removed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-grotesque text-2xl sm:text-3xl font-bold">
            In Motion Videos ({reels.length})
          </h2>
          <p className="text-xs text-[#433F3A]">
            Upload short vertical 9:16 videos (.mp4) straight from your phone.
          </p>
        </div>
        <button
          onClick={openNew}
          className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>UPLOAD NEW VIDEO</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {reels.map((r) => (
          <div
            key={r.id}
            className={`bg-white border p-3 flex flex-col justify-between gap-2.5 ${
              r.is_active ? 'border-[#0D0C0B]/15' : 'border-[#B92828]/40 opacity-70'
            }`}
          >
            <div>
              <div className="relative aspect-[9/16] bg-black overflow-hidden mb-2.5">
                <video
                  src={r.video_url}
                  muted
                  loop
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 bg-black/75 text-white px-2 py-0.5 font-micro text-[8px]">
                  {r.tag}
                </span>
              </div>
              <h3 className="text-xs font-bold leading-snug line-clamp-2">{r.title}</h3>
              <p className="text-[11px] text-[#433F3A] mt-0.5 line-clamp-2">{r.caption}</p>
            </div>

            <div className="flex items-center gap-1.5 pt-2 border-t border-[#0D0C0B]/10">
              <button
                onClick={() => setEditing({ ...r, _isNew: false })}
                className="flex-1 h-8 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[8.5px] font-bold cursor-pointer"
              >
                EDIT
              </button>
              <button
                onClick={() => toggleActive(r)}
                className="w-8 h-8 border border-[#0D0C0B]/30 flex items-center justify-center cursor-pointer"
              >
                {r.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => deleteReel(r)}
                className="w-8 h-8 border border-[#0D0C0B]/30 text-[#433F3A] hover:text-[#B92828] flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Video Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#F2EFEA] border border-[#0D0C0B]/20 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#0D0C0B]/15 bg-white flex items-center justify-between">
              <h3 className="font-grotesque text-xl font-bold flex items-center gap-2">
                <Film className="w-4 h-4 text-[#B92828]" />
                <span>{editing._isNew ? 'Upload New Video' : 'Edit Video'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 border border-[#0D0C0B]/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-sm">
              <div className="bg-white border border-[#0D0C0B]/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-micro text-[8.5px] font-bold">
                    VERTICAL VIDEO (.MP4, MAX 50MB) *
                  </span>
                  <label className="h-8 px-3 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[8.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{uploading ? 'UPLOADING...' : 'PICK VIDEO'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleUploadVideo(e.target.files?.[0])}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={editing.video_url}
                  onChange={(e) => setEditing({ ...editing, video_url: e.target.value })}
                  placeholder="/assets/videos/... or uploaded video URL"
                  className="w-full h-9 px-2.5 bg-[#F6F4EF] border border-[#0D0C0B]/20 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">TAG</label>
                  <input
                    type="text"
                    value={editing.tag}
                    onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                    placeholder="CLIENT FITTING"
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    BUTTON TEXT
                  </label>
                  <input
                    type="text"
                    value={editing.cta_label}
                    onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                    placeholder="SHOP THIS LOOK"
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                  VIDEO TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="e.g. Client Trying On Kaftan"
                  className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
                />
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">CAPTION</label>
                <textarea
                  rows={2}
                  value={editing.caption || ''}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#0D0C0B]/30 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    LINK TO SECTION
                  </label>
                  <select
                    value={editing.cta_href || '#lookbook'}
                    onChange={(e) => setEditing({ ...editing, cta_href: e.target.value })}
                    className="w-full h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs"
                  >
                    <option value="#lookbook">Lookbook</option>
                    <option value="#the-rail">The Rail</option>
                    <option value="#atelier">Agbada Collection</option>
                    <option value="#kaftans">The Kaftan House</option>
                    <option value="#headwear">Caps &amp; Resort</option>
                  </select>
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    OR WHATSAPP MESSAGE (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={editing.whatsapp_text || ''}
                    onChange={(e) => setEditing({ ...editing, whatsapp_text: e.target.value })}
                    placeholder="Leave blank to link to section"
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#0D0C0B]/15 bg-white flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 px-4 border border-[#0D0C0B]/30 font-micro text-[9.5px] font-bold cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="h-10 px-6 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'SAVING...' : 'PUBLISH VIDEO LIVE'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
