import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LogOut,
  Package,
  Scissors,
  ShoppingBag,
  Settings,
  LayoutDashboard,
  Plus,
  Search,
  Upload,
  Eye,
  EyeOff,
  Trash2,
  X,
  RefreshCw,
  MessageCircle,
  ExternalLink,
  Check,
  Calendar,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { uploadProductMedia, DEFAULT_SETTINGS } from '../lib/storeSync';
import { buildWhatsAppUrl } from '../data/showroomData';

const SECTIONS = [
  { key: 'all', label: 'ALL' },
  { key: 'rail', label: 'THE RAIL' },
  { key: 'agbada', label: 'AGBADA' },
  { key: 'kaftan', label: 'KAFTANS' },
  { key: 'headwear', label: 'CAPS & HATS' },
  { key: 'streetwear', label: 'STREETWEAR' },
  { key: 'resort', label: 'RESORT' },
  { key: 'styling', label: 'STYLING' },
];

const ORDER_STATUSES = ['new', 'packing', 'delivering', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['paid', 'pending', 'refunded'];
const FITTING_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'measured', label: 'Measured' },
  { key: 'sewing', label: 'Sewing' },
  { key: 'fitting_ready', label: 'Ready for Fitting' },
  { key: 'delivered', label: 'Delivered' },
];

function cleanPhoneForWa(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  if (!digits) return null;
  if (digits.startsWith('0') && digits.length === 10) return `233${digits.slice(1)}`;
  return digits;
}

function fmtGHS(val) {
  return `GHS ${Number(val || 0).toLocaleString('en-US')}`;
}

export default function AdminPortal() {
  const [authLoading, setAuthLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  // Login / First-time setup state
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('myzzkhandy@gmail.com');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard tabs & data
  const [tab, setTab] = useState('overview'); // 'overview' | 'orders' | 'fittings' | 'products' | 'settings'
  const [loadingData, setLoadingData] = useState(false);
  const [orders, setOrders] = useState([]);
  const [fittings, setFittings] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toast, setToast] = useState('');

  // Filters
  const [orderFilter, setOrderFilter] = useState('all');
  const [fittingFilter, setFittingFilter] = useState('all');
  const [productSection, setProductSection] = useState('all');
  const [productQuery, setProductQuery] = useState('');

  // Modals
  const [editingProduct, setEditingProduct] = useState(null); // null | product object (new or existing)
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [newWalkinOpen, setNewWalkinOpen] = useState(false);
  const [walkinForm, setWalkinForm] = useState({
    request_type: 'agbada',
    design_name: '',
    client_name: '',
    client_phone: '',
    preferred_color: '',
    event_date: '',
    quoted_ghs: '',
    deposit_paid_ghs: '',
    notes: '',
  });

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  // Verify whether current Supabase session email is in public.admin_users
  const verifyAdminSession = useCallback(async (sess) => {
    setSession(sess);
    if (!sess?.user?.email) {
      setIsAuthorizedAdmin(false);
      setAuthLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('admin_users')
      .select('email, role')
      .eq('email', sess.user.email.toLowerCase())
      .maybeSingle();

    if (!error && data) {
      setIsAuthorizedAdmin(true);
    } else {
      setIsAuthorizedAdmin(false);
    }
    setAuthLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) verifyAdminSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) verifyAdminSession(nextSession);
    });
    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [verifyAdminSession]);

  const loadAllData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    try {
      const [ordRes, fitRes, prodRes, setRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase
          .from('custom_orders')
          .select('*')
          .order('event_date', { ascending: true, nullsFirst: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('products')
          .select('*')
          .order('section', { ascending: true })
          .order('sort_order', { ascending: true }),
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (!ordRes.error && ordRes.data) setOrders(ordRes.data);
      if (!fitRes.error && fitRes.data) setFittings(fitRes.data);
      if (!prodRes.error && prodRes.data) setProducts(prodRes.data);
      if (!setRes.error && setRes.data) setSettings({ ...DEFAULT_SETTINGS, ...setRes.data });
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (isAuthorizedAdmin) loadAllData();
  }, [isAuthorizedAdmin, loadAllData]);

  // Auth submit
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthErr('');
    setAuthMsg('');
    setAuthBusy(true);
    try {
      if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (error) setAuthErr(error.message);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
        });
        if (error) {
          setAuthErr(error.message);
        } else if (data.session) {
          setAuthMsg('Admin account created and signed in!');
        } else {
          setAuthMsg(
            'Account created! Check your email inbox (myzzkhandy@gmail.com) to confirm, then sign in.'
          );
          setAuthMode('signin');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIsAuthorizedAdmin(false);
  };

  // Order updates
  const updateOrder = async (id, patch) => {
    const { error } = await supabase.from('orders').update(patch).eq('id', id);
    if (!error) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
      showToast('Order updated');
    } else {
      showToast(`Error: ${error.message}`);
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order permanently?')) return;
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (!error) {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      showToast('Order deleted');
    }
  };

  // Custom Fitting updates
  const updateFitting = async (id, patch) => {
    const { error } = await supabase.from('custom_orders').update(patch).eq('id', id);
    if (!error) {
      setFittings((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
      showToast('Fitting updated');
    } else {
      showToast(`Error: ${error.message}`);
    }
  };

  const deleteFitting = async (id) => {
    if (!window.confirm('Delete this custom order record?')) return;
    const { error } = await supabase.from('custom_orders').delete().eq('id', id);
    if (!error) {
      setFittings((prev) => prev.filter((f) => f.id !== id));
      showToast('Fitting deleted');
    }
  };

  const handleAddWalkin = async (e) => {
    e.preventDefault();
    const payload = {
      request_type: walkinForm.request_type,
      design_name: walkinForm.design_name.trim(),
      client_name: walkinForm.client_name.trim(),
      client_phone: walkinForm.client_phone.trim() || null,
      preferred_color: walkinForm.preferred_color.trim() || null,
      event_date: walkinForm.event_date || null,
      quoted_ghs: walkinForm.quoted_ghs ? Number(walkinForm.quoted_ghs) : null,
      deposit_paid_ghs: walkinForm.deposit_paid_ghs ? Number(walkinForm.deposit_paid_ghs) : 0,
      notes: walkinForm.notes.trim() || null,
      status: 'measured',
    };
    const { data, error } = await supabase.from('custom_orders').insert(payload).select().single();
    if (!error && data) {
      setFittings((prev) => [data, ...prev]);
      setNewWalkinOpen(false);
      setWalkinForm({
        request_type: 'agbada',
        design_name: '',
        client_name: '',
        client_phone: '',
        preferred_color: '',
        event_date: '',
        quoted_ghs: '',
        deposit_paid_ghs: '',
        notes: '',
      });
      showToast('Walk-in fitting added');
    } else if (error) {
      showToast(`Error: ${error.message}`);
    }
  };

  // Product edits & image upload
  const openNewProductModal = () => {
    setEditingProduct({
      _isNew: true,
      id: '',
      section: 'rail',
      code: '',
      collection: 'NEW ARRIVAL',
      name: '',
      subtitle: '',
      description: '',
      fabric: '',
      palette: '',
      price_ghs: 1200,
      is_custom_only: false,
      sizes: ['S', 'M', 'L', 'XL'],
      sold_out_sizes: [],
      image_url: '',
      secondary_image_url: '',
      detail_image_url: '',
      color_hex: '#181818',
      short_label: '',
      is_active: true,
      sort_order: products.length + 1,
    });
  };

  const handleImageFileUpload = async (file, fieldName) => {
    if (!file) return;
    setUploadingImg(true);
    try {
      const publicUrl = await uploadProductMedia(file, editingProduct?.section || 'products');
      setEditingProduct((prev) => ({ ...prev, [fieldName]: publicUrl }));
      showToast('Image uploaded!');
    } catch (err) {
      showToast(`Upload failed: ${err.message}`);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const isCustom =
        editingProduct.section === 'agbada' ||
        editingProduct.section === 'kaftan' ||
        Boolean(editingProduct.is_custom_only);

      const generatedId =
        editingProduct.id?.trim() ||
        `${editingProduct.section}-${editingProduct.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

      const row = {
        id: generatedId,
        section: editingProduct.section,
        code: editingProduct.code || null,
        collection: editingProduct.collection || null,
        name: editingProduct.name.trim(),
        subtitle: editingProduct.subtitle || null,
        description: editingProduct.description || null,
        fabric: editingProduct.fabric || null,
        palette: editingProduct.palette || null,
        price_ghs: isCustom ? null : Number(editingProduct.price_ghs || 0),
        is_custom_only: isCustom,
        sizes: isCustom
          ? ['CUSTOM']
          : editingProduct.section === 'headwear'
          ? ['OS']
          : editingProduct.sizes?.length
          ? editingProduct.sizes
          : ['S', 'M', 'L', 'XL'],
        sold_out_sizes: editingProduct.sold_out_sizes || [],
        image_url: editingProduct.image_url.trim(),
        secondary_image_url: editingProduct.secondary_image_url?.trim() || null,
        detail_image_url: editingProduct.detail_image_url?.trim() || null,
        color_hex: editingProduct.color_hex || null,
        short_label: editingProduct.short_label || null,
        is_active: Boolean(editingProduct.is_active),
        sort_order: Number(editingProduct.sort_order || 0),
      };

      const { data, error } = editingProduct._isNew
        ? await supabase.from('products').insert(row).select().single()
        : await supabase.from('products').update(row).eq('id', editingProduct.id).select().single();

      if (error) {
        showToast(`Save error: ${error.message}`);
      } else if (data) {
        setProducts((prev) =>
          editingProduct._isNew
            ? [data, ...prev]
            : prev.map((p) => (p.id === data.id ? data : p))
        );
        setEditingProduct(null);
        showToast(editingProduct._isNew ? 'Product added live!' : 'Product updated live!');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleProductActive = async (prod) => {
    const next = !prod.is_active;
    const { error } = await supabase.from('products').update({ is_active: next }).eq('id', prod.id);
    if (!error) {
      setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, is_active: next } : p)));
      showToast(next ? 'Visible on store' : 'Hidden from store');
    }
  };

  const toggleSizeSoldOut = async (prod, sz) => {
    const current = prod.sold_out_sizes || [];
    const next = current.includes(sz) ? current.filter((x) => x !== sz) : [...current, sz];
    const { error } = await supabase
      .from('products')
      .update({ sold_out_sizes: next })
      .eq('id', prod.id);
    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, sold_out_sizes: next } : p))
      );
      showToast(`${sz} marked ${next.includes(sz) ? 'Sold Out' : 'In Stock'}`);
    }
  };

  const deleteProduct = async (prod) => {
    if (!window.confirm(`Remove "${prod.name}" from your catalogue?`)) return;
    const { error } = await supabase.from('products').delete().eq('id', prod.id);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== prod.id));
      showToast('Product removed');
    }
  };

  // Settings save
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { error } = await supabase
        .from('store_settings')
        .update({
          whatsapp_number: settings.whatsapp_number.replace(/[^\d]/g, ''),
          phone_primary: settings.phone_primary,
          phone_secondary: settings.phone_secondary,
          email: settings.email,
          delivery_accra_ghs: Number(settings.delivery_accra_ghs || 0),
          delivery_ghana_ghs: Number(settings.delivery_ghana_ghs || 0),
          delivery_worldwide_ghs: Number(settings.delivery_worldwide_ghs || 0),
          rate_usd: Number(settings.rate_usd || 0.065),
          rate_gbp: Number(settings.rate_gbp || 0.052),
          rate_eur: Number(settings.rate_eur || 0.061),
          announcement_text: settings.announcement_text || '',
        })
        .eq('id', 1);

      if (!error) showToast('Store settings saved live!');
      else showToast(`Error: ${error.message}`);
    } finally {
      setSavingSettings(false);
    }
  };

  // Derived KPI stats
  const stats = useMemo(() => {
    const paidRevenue = orders
      .filter((o) => o.payment_status === 'paid')
      .reduce((s, o) => s + Number(o.total_ghs || 0), 0);
    const customDeposits = fittings.reduce((s, f) => s + Number(f.deposit_paid_ghs || 0), 0);
    const newOrders = orders.filter((o) => o.order_status === 'new').length;
    const activeFittings = fittings.filter((f) => f.status !== 'delivered').length;
    const activeProducts = products.filter((p) => p.is_active).length;
    return { paidRevenue, customDeposits, newOrders, activeFittings, activeProducts };
  }, [orders, fittings, products]);

  const filteredOrders = useMemo(
    () => (orderFilter === 'all' ? orders : orders.filter((o) => o.order_status === orderFilter)),
    [orders, orderFilter]
  );

  const filteredFittings = useMemo(
    () => (fittingFilter === 'all' ? fittings : fittings.filter((f) => f.status === fittingFilter)),
    [fittings, fittingFilter]
  );

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      const secOk = productSection === 'all' || p.section === productSection;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.collection || '').toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q);
      return secOk && qOk;
    });
  }, [products, productSection, productQuery]);

  // =========================================================================
  // LOADING / AUTH / UNAUTHORIZED SCREENS
  // =========================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0D0C0B] text-white flex items-center justify-center">
        <p className="font-micro text-xs tracking-widest">LOADING STUDIO PORTAL...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#0D0C0B] text-[#F2EFEA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#161513] border border-white/15 p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <img src="/assets/brand/footprints-light.svg" alt="" className="w-7 h-7" />
            <div>
              <h1 className="font-grotesque text-xl font-bold tracking-[0.12em]">MZ-KHANDIES</h1>
              <p className="font-micro text-[9.5px] text-[#C8C2B8]">STUDIO MANAGEMENT PORTAL</p>
            </div>
          </div>

          <div className="grid grid-cols-2 border border-white/20 mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setAuthErr('');
                setAuthMsg('');
              }}
              className={`h-10 font-micro text-[10px] font-bold cursor-pointer ${
                authMode === 'signin' ? 'bg-white text-[#0D0C0B]' : 'text-white/75'
              }`}
            >
              SIGN IN
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setAuthErr('');
                setAuthMsg('');
              }}
              className={`h-10 font-micro text-[10px] font-bold cursor-pointer ${
                authMode === 'signup' ? 'bg-white text-[#0D0C0B]' : 'text-white/75'
              }`}
            >
              FIRST-TIME SETUP
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block font-micro text-[9px] text-[#C8C2B8] mb-1.5">
                OWNER EMAIL
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 bg-black/50 border border-white/20 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block font-micro text-[9px] text-[#C8C2B8] mb-1.5">
                {authMode === 'signup' ? 'CHOOSE ADMIN PASSWORD (6+ CHARS)' : 'PASSWORD'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 bg-black/50 border border-white/20 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>

            {authErr && (
              <p className="text-xs text-[#FF6B6B] bg-[#B92828]/15 border border-[#B92828]/40 px-3 py-2">
                {authErr}
              </p>
            )}
            {authMsg && (
              <p className="text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 px-3 py-2">
                {authMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full h-12 bg-white text-[#0D0C0B] hover:bg-[#B92828] hover:text-white transition-colors font-micro text-[10.5px] font-bold cursor-pointer disabled:opacity-50"
            >
              {authBusy
                ? 'PLEASE WAIT...'
                : authMode === 'signin'
                ? 'OPEN STUDIO PORTAL →'
                : 'CREATE OWNER LOGIN →'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/15 flex items-center justify-between text-xs text-[#A8A298]">
            <span>Authorized: myzzkhandy@gmail.com</span>
            <a href="/" className="text-white underline underline-offset-4">
              ← Back to Store
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#0D0C0B] text-white flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-[#161513] border border-white/15 p-8 text-center space-y-4">
          <h2 className="font-grotesque text-2xl font-bold">Access Restricted</h2>
          <p className="text-sm text-[#C8C2B8]">
            Signed in as <strong>{session.user.email}</strong>, which is not authorized for the
            Mz-Khandies Studio Portal.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={handleSignOut}
              className="h-10 px-5 bg-white text-[#0D0C0B] font-micro text-[10px] font-bold cursor-pointer"
            >
              SIGN OUT
            </button>
            <a
              href="/"
              className="h-10 px-5 border border-white/30 font-micro text-[10px] font-bold inline-flex items-center"
            >
              BACK TO STORE
            </a>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED OWNER DASHBOARD
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F2EFEA] text-[#0D0C0B] pb-16">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 bg-[#0D0C0B] text-white border-b border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/assets/brand/footprints-light.svg" alt="" className="w-5 h-5" />
            <div>
              <span className="font-grotesque text-sm font-bold tracking-[0.12em]">
                MZ-KHANDIES STUDIO
              </span>
              <span className="hidden sm:inline font-micro text-[9px] text-[#C8C2B8] ml-2.5">
                {session.user.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadAllData}
              title="Refresh data"
              className="h-8 px-2.5 border border-white/25 hover:border-white text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline font-micro text-[9px]">REFRESH</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="h-8 px-2.5 border border-white/25 hover:border-white font-micro text-[9px] inline-flex items-center gap-1.5"
            >
              <span>VIEW STORE</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={handleSignOut}
              className="h-8 px-2.5 bg-white text-[#0D0C0B] hover:bg-[#B92828] hover:text-white transition-colors font-micro text-[9px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">SIGN OUT</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Horizontal Scroll on Phone) */}
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-white/10">
          {[
            { id: 'overview', label: 'OVERVIEW', Icon: LayoutDashboard },
            { id: 'orders', label: `ORDERS (${orders.length})`, Icon: ShoppingBag },
            { id: 'fittings', label: `FITTINGS (${fittings.length})`, Icon: Scissors },
            { id: 'products', label: `PRODUCTS (${products.length})`, Icon: Package },
            { id: 'settings', label: 'SETTINGS', Icon: Settings },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-shrink-0 px-3.5 py-3 font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                tab === id
                  ? 'border-[#B92828] text-white'
                  : 'border-transparent text-[#B8B2A8] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[95] bg-[#0D0C0B] text-white px-4 py-2.5 border border-white/20 shadow-xl font-micro text-[10px] flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Workspace */}
      <main className="max-w-[1440px] mx-auto px-4 md:px-8 py-6">
        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-micro text-[9.5px] text-[#433F3A]">LIVE STUDIO OVERVIEW</p>
                <h2 className="font-grotesque text-3xl font-bold mt-0.5">
                  Welcome back, Mz-Khandies
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setTab('products');
                    openNewProductModal();
                  }}
                  className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD PRODUCT</span>
                </button>
                <button
                  onClick={() => {
                    setTab('fittings');
                    setNewWalkinOpen(true);
                  }}
                  className="h-10 px-4 border border-[#0D0C0B] text-[#0D0C0B] hover:bg-[#0D0C0B] hover:text-white font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>LOG WALK-IN FITTING</span>
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5">
                <p className="font-micro text-[9px] text-[#433F3A]">PAID STORE REVENUE</p>
                <p className="font-grotesque text-2xl sm:text-3xl font-bold mt-1.5">
                  {fmtGHS(stats.paidRevenue)}
                </p>
                <p className="text-[11px] text-[#433F3A] mt-1">
                  + {fmtGHS(stats.customDeposits)} fitting deposits
                </p>
              </div>
              <button
                onClick={() => setTab('orders')}
                className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5 text-left hover:border-[#0D0C0B] cursor-pointer"
              >
                <p className="font-micro text-[9px] text-[#433F3A]">NEW ORDERS</p>
                <p className="font-grotesque text-2xl sm:text-3xl font-bold mt-1.5 text-[#B92828]">
                  {stats.newOrders}
                </p>
                <p className="text-[11px] text-[#433F3A] mt-1">{orders.length} total orders</p>
              </button>
              <button
                onClick={() => setTab('fittings')}
                className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5 text-left hover:border-[#0D0C0B] cursor-pointer"
              >
                <p className="font-micro text-[9px] text-[#433F3A]">ACTIVE CUSTOM FITTINGS</p>
                <p className="font-grotesque text-2xl sm:text-3xl font-bold mt-1.5">
                  {stats.activeFittings}
                </p>
                <p className="text-[11px] text-[#433F3A] mt-1">Agbada, Kaftan &amp; Measurements</p>
              </button>
              <button
                onClick={() => setTab('products')}
                className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5 text-left hover:border-[#0D0C0B] cursor-pointer"
              >
                <p className="font-micro text-[9px] text-[#433F3A]">LIVE CATALOGUE</p>
                <p className="font-grotesque text-2xl sm:text-3xl font-bold mt-1.5">
                  {stats.activeProducts}
                </p>
                <p className="text-[11px] text-[#433F3A] mt-1">of {products.length} pieces active</p>
              </button>
            </div>

            {/* Quick Split: Recent Orders + Upcoming Fittings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#0D0C0B]/15 p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#0D0C0B]/10">
                  <h3 className="font-grotesque text-lg font-bold">Recent Orders</h3>
                  <button
                    onClick={() => setTab('orders')}
                    className="font-micro text-[9.5px] underline cursor-pointer"
                  >
                    VIEW ALL →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-[#433F3A] py-8 text-center">
                    Orders placed via Paystack or WhatsApp will appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0D0C0B]/10 mt-2">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{o.customer_name}</p>
                          <p className="font-micro text-[9px] text-[#433F3A]">
                            {o.reference} · {o.order_status.toUpperCase()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-micro text-xs font-bold">{fmtGHS(o.total_ghs)}</p>
                          <span
                            className={`font-micro text-[8.5px] px-1.5 py-0.5 ${
                              o.payment_status === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {o.payment_status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#0D0C0B]/15 p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#0D0C0B]/10">
                  <h3 className="font-grotesque text-lg font-bold">Upcoming Custom Fittings</h3>
                  <button
                    onClick={() => setTab('fittings')}
                    className="font-micro text-[9.5px] underline cursor-pointer"
                  >
                    VIEW ALL →
                  </button>
                </div>
                {fittings.length === 0 ? (
                  <p className="text-xs text-[#433F3A] py-8 text-center">
                    Agbada, Kaftan &amp; Size Guide custom requests will appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0D0C0B]/10 mt-2">
                    {fittings.slice(0, 5).map((f) => (
                      <div key={f.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {f.client_name} — {f.design_name}
                          </p>
                          <p className="font-micro text-[9px] text-[#433F3A]">
                            {f.request_type.toUpperCase()} · {f.status.replace('_', ' ').toUpperCase()}
                          </p>
                        </div>
                        {f.event_date && (
                          <span className="font-micro text-[9px] bg-[#0D0C0B] text-white px-2 py-1 whitespace-nowrap">
                            {f.event_date}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: ORDERS ==================== */}
        {tab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-grotesque text-2xl sm:text-3xl font-bold">Store Orders</h2>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {['all', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`h-8 px-3 border font-micro text-[9px] font-bold cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                        : 'bg-white border-[#0D0C0B]/25 text-[#0D0C0B]'
                    }`}
                  >
                    {st.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-[#0D0C0B]/15 p-10 text-center text-sm text-[#433F3A]">
                No orders in this filter yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredOrders.map((order) => {
                  const waNum = cleanPhoneForWa(order.customer_phone);
                  return (
                    <div
                      key={order.id}
                      className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-micro text-[10px] font-bold bg-[#0D0C0B] text-white px-2 py-0.5">
                              {order.reference}
                            </span>
                            <span
                              className={`font-micro text-[9px] font-bold px-2 py-0.5 ${
                                order.payment_status === 'paid'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {order.payment_status.toUpperCase()} ·{' '}
                              {order.payment_method.toUpperCase()}
                            </span>
                            <span className="text-[11px] text-[#433F3A]">
                              {new Date(order.created_at).toLocaleString()}
                            </span>
                          </div>
                          <h3 className="text-base font-bold mt-1.5">{order.customer_name}</h3>
                          <p className="text-xs text-[#433F3A]">
                            {order.customer_phone}
                            {order.customer_email ? ` · ${order.customer_email}` : ''}
                          </p>
                          <p className="text-xs text-[#2F2C28] mt-1">
                            <strong>Delivery:</strong> {order.delivery_method}
                            {order.delivery_address ? ` — ${order.delivery_address}` : ''}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-micro text-lg font-bold">{fmtGHS(order.total_ghs)}</p>
                          <p className="text-[11px] text-[#433F3A]">
                            Items {fmtGHS(order.subtotal_ghs)} + Delivery{' '}
                            {fmtGHS(order.delivery_fee_ghs)}
                          </p>
                        </div>
                      </div>

                      {/* Ordered Items List */}
                      <div className="bg-[#F6F4EF] p-3 space-y-1 text-xs">
                        {(order.items || []).map((it, idx) => (
                          <div key={idx} className="flex justify-between gap-2">
                            <span>
                              {it.name} <strong>(Size {it.size})</strong> × {it.qty}
                            </span>
                            <span className="font-micro text-[10px]">
                              {fmtGHS((it.priceGHS || 0) * (it.qty || 1))}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Controls Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0D0C0B]/10">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.order_status}
                            onChange={(e) =>
                              updateOrder(order.id, { order_status: e.target.value })
                            }
                            className="h-9 px-2.5 bg-white border border-[#0D0C0B]/35 font-micro text-[9.5px] font-bold cursor-pointer"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                STATUS: {s.toUpperCase()}
                              </option>
                            ))}
                          </select>

                          <select
                            value={order.payment_status}
                            onChange={(e) =>
                              updateOrder(order.id, { payment_status: e.target.value })
                            }
                            className="h-9 px-2.5 bg-white border border-[#0D0C0B]/35 font-micro text-[9.5px] font-bold cursor-pointer"
                          >
                            {PAYMENT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                PAYMENT: {s.toUpperCase()}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                `Hello ${order.customer_name}! This is Mz-Khandies Kollection regarding your order ${order.reference}.`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="h-9 px-3.5 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9px] font-bold inline-flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WHATSAPP CLIENT</span>
                            </a>
                          )}
                          <button
                            onClick={() => deleteOrder(order.id)}
                            aria-label="Delete order"
                            className="w-9 h-9 border border-[#0D0C0B]/25 text-[#433F3A] hover:text-[#B92828] hover:border-[#B92828] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: CUSTOM FITTINGS (AGBADA / KAFTAN / MEASUREMENTS) ==================== */}
        {tab === 'fittings' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-grotesque text-2xl sm:text-3xl font-bold">
                  Custom Fittings &amp; Measurements
                </h2>
                <p className="text-xs text-[#433F3A]">
                  Agbada, Kaftan &amp; Size Guide requests — sorted by upcoming event date.
                </p>
              </div>
              <button
                onClick={() => setNewWalkinOpen(true)}
                className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ADD WALK-IN CLIENT</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setFittingFilter('all')}
                className={`h-8 px-3 border font-micro text-[9px] font-bold flex-shrink-0 cursor-pointer ${
                  fittingFilter === 'all'
                    ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                    : 'bg-white border-[#0D0C0B]/25'
                }`}
              >
                ALL
              </button>
              {FITTING_STATUSES.map((st) => (
                <button
                  key={st.key}
                  onClick={() => setFittingFilter(st.key)}
                  className={`h-8 px-3 border font-micro text-[9px] font-bold flex-shrink-0 cursor-pointer ${
                    fittingFilter === st.key
                      ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                      : 'bg-white border-[#0D0C0B]/25'
                  }`}
                >
                  {st.label.toUpperCase()}
                </button>
              ))}
            </div>

            {filteredFittings.length === 0 ? (
              <div className="bg-white border border-[#0D0C0B]/15 p-10 text-center text-sm text-[#433F3A]">
                No custom fitting requests in this stage yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredFittings.map((fit) => {
                  const balance = Math.max(
                    0,
                    Number(fit.quoted_ghs || 0) - Number(fit.deposit_paid_ghs || 0)
                  );
                  const waNum = cleanPhoneForWa(fit.client_phone);
                  const measEntries = Object.entries(fit.measurements || {}).filter(([, v]) => v);

                  return (
                    <div
                      key={fit.id}
                      className="bg-white border border-[#0D0C0B]/15 p-4 sm:p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex gap-3.5">
                        {fit.design_image && (
                          <img
                            src={fit.design_image}
                            alt=""
                            className="w-20 h-24 object-cover bg-[#181715] flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-micro text-[8.5px] font-bold bg-[#0D0C0B] text-white px-2 py-0.5">
                              {fit.request_type.toUpperCase()}
                              {fit.design_code ? ` NO. ${fit.design_code}` : ''}
                            </span>
                            {fit.event_date && (
                              <span className="font-micro text-[8.5px] font-bold bg-[#B92828] text-white px-2 py-0.5 inline-flex items-center gap-1">
                                <Calendar className="w-2.5 h-2.5" />
                                {fit.event_date}
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold mt-1">{fit.client_name}</h3>
                          <p className="text-xs font-medium text-[#2F2C28]">{fit.design_name}</p>
                          {fit.client_phone && (
                            <p className="text-xs text-[#433F3A] mt-0.5">{fit.client_phone}</p>
                          )}
                          {fit.preferred_color && (
                            <p className="text-xs text-[#433F3A] mt-0.5">
                              Color: <strong>{fit.preferred_color}</strong>
                            </p>
                          )}
                        </div>
                      </div>

                      {measEntries.length > 0 && (
                        <div className="bg-[#F6F4EF] p-2.5 flex flex-wrap gap-3 text-xs">
                          {measEntries.map(([k, v]) => (
                            <span key={k}>
                              <strong className="uppercase text-[10px]">{k}:</strong> {v}
                            </span>
                          ))}
                        </div>
                      )}

                      {fit.notes && (
                        <p className="text-xs text-[#2F2C28] bg-[#F6F4EF] p-2.5">{fit.notes}</p>
                      )}

                      {/* Quote & Deposit Tracker */}
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <label className="block font-micro text-[8px] text-[#433F3A] mb-1">
                            QUOTE (GHS)
                          </label>
                          <input
                            type="number"
                            defaultValue={fit.quoted_ghs ?? ''}
                            onBlur={(e) =>
                              updateFitting(fit.id, {
                                quoted_ghs: e.target.value ? Number(e.target.value) : null,
                              })
                            }
                            placeholder="0"
                            className="w-full h-8 px-2 border border-[#0D0C0B]/30 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-micro text-[8px] text-[#433F3A] mb-1">
                            DEPOSIT PAID
                          </label>
                          <input
                            type="number"
                            defaultValue={fit.deposit_paid_ghs ?? 0}
                            onBlur={(e) =>
                              updateFitting(fit.id, {
                                deposit_paid_ghs: Number(e.target.value || 0),
                              })
                            }
                            placeholder="0"
                            className="w-full h-8 px-2 border border-[#0D0C0B]/30 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-micro text-[8px] text-[#433F3A] mb-1">
                            BALANCE DUE
                          </label>
                          <div className="h-8 px-2 bg-[#F2EFEA] border border-[#0D0C0B]/15 flex items-center font-micro text-[10px] font-bold">
                            {fmtGHS(balance)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0D0C0B]/10">
                        <select
                          value={fit.status}
                          onChange={(e) => updateFitting(fit.id, { status: e.target.value })}
                          className="h-9 px-2.5 bg-white border border-[#0D0C0B]/35 font-micro text-[9.5px] font-bold cursor-pointer"
                        >
                          {FITTING_STATUSES.map((s) => (
                            <option key={s.key} value={s.key}>
                              STAGE: {s.label.toUpperCase()}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-2">
                          <a
                            href={
                              waNum
                                ? `https://wa.me/${waNum}?text=${encodeURIComponent(
                                    `Hello ${fit.client_name}! This is Mz-Khandies Kollection regarding your custom ${fit.design_name}.`
                                  )}`
                                : buildWhatsAppUrl(`Custom Fitting note for ${fit.client_name} — ${fit.design_name}`)
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="h-9 px-3 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9px] font-bold inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WHATSAPP</span>
                          </a>
                          <button
                            onClick={() => deleteFitting(fit.id)}
                            aria-label="Delete fitting"
                            className="w-9 h-9 border border-[#0D0C0B]/25 text-[#433F3A] hover:text-[#B92828] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: PRODUCTS & STOCK ==================== */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-grotesque text-2xl sm:text-3xl font-bold">
                  Catalogue &amp; Stock ({filteredProducts.length})
                </h2>
                <p className="text-xs text-[#433F3A]">
                  Edit prices, mark sizes Sold Out, upload photos from your phone, or hide items
                  instantly.
                </p>
              </div>
              <button
                onClick={openNewProductModal}
                className="h-10 px-4 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ADD NEW PRODUCT</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative sm:w-72">
                <Search className="w-3.5 h-3.5 text-[#433F3A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search product..."
                  className="w-full h-9 pl-9 pr-3 bg-white border border-[#0D0C0B]/30 text-xs focus:outline-none focus:border-[#0D0C0B]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {SECTIONS.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setProductSection(s.key)}
                    className={`h-9 px-3 border font-micro text-[9px] font-bold flex-shrink-0 cursor-pointer ${
                      productSection === s.key
                        ? 'bg-[#0D0C0B] text-white border-[#0D0C0B]'
                        : 'bg-white border-[#0D0C0B]/25'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className={`bg-white border p-4 flex flex-col justify-between gap-3 ${
                    prod.is_active ? 'border-[#0D0C0B]/15' : 'border-[#B92828]/40 opacity-70'
                  }`}
                >
                  <div className="flex gap-3.5">
                    <div className="w-20 h-24 bg-[#EAE6DF] flex-shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-micro text-[8.5px] text-[#433F3A]">
                          {prod.section.toUpperCase()}
                          {prod.code ? ` · ${prod.code}` : ''}
                        </span>
                        {!prod.is_active && (
                          <span className="font-micro text-[8px] bg-[#B92828] text-white px-1.5 py-0.5">
                            HIDDEN
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold leading-snug mt-0.5 line-clamp-2">
                        {prod.name}
                      </h3>
                      <p className="font-micro text-xs font-bold mt-1 text-[#0D0C0B]">
                        {prod.is_custom_only || prod.price_ghs == null
                          ? 'MADE TO ORDER'
                          : fmtGHS(prod.price_ghs)}
                      </p>
                    </div>
                  </div>

                  {/* Quick 1-Tap Size Sold-Out Toggles (for ready-to-wear) */}
                  {!prod.is_custom_only && (prod.sizes || []).length > 0 && (
                    <div>
                      <p className="font-micro text-[8px] text-[#433F3A] mb-1">
                        TAP SIZE TO TOGGLE SOLD OUT
                      </p>
                      <div className="flex items-center gap-1 flex-wrap">
                        {(prod.sizes || []).map((sz) => {
                          const sold = (prod.sold_out_sizes || []).includes(sz);
                          return (
                            <button
                              key={sz}
                              onClick={() => toggleSizeSoldOut(prod, sz)}
                              className={`h-7 px-2 border font-micro text-[9px] font-bold cursor-pointer ${
                                sold
                                  ? 'bg-[#B92828]/15 border-[#B92828] text-[#B92828] line-through'
                                  : 'bg-[#F2EFEA] border-[#0D0C0B]/30 text-[#0D0C0B]'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2 border-t border-[#0D0C0B]/10">
                    <button
                      onClick={() => setEditingProduct({ ...prod, _isNew: false })}
                      className="flex-1 h-8 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9px] font-bold cursor-pointer"
                    >
                      EDIT DETAILS / PHOTO
                    </button>
                    <button
                      onClick={() => toggleProductActive(prod)}
                      title={prod.is_active ? 'Hide from store' : 'Show on store'}
                      className="w-8 h-8 border border-[#0D0C0B]/30 flex items-center justify-center hover:bg-[#0D0C0B] hover:text-white cursor-pointer"
                    >
                      {prod.is_active ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => deleteProduct(prod)}
                      title="Delete product"
                      className="w-8 h-8 border border-[#0D0C0B]/30 text-[#433F3A] hover:text-[#B92828] hover:border-[#B92828] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 5: STORE SETTINGS ==================== */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl bg-white border border-[#0D0C0B]/15 p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="font-grotesque text-2xl font-bold">Store Settings</h2>
              <p className="text-xs text-[#433F3A] mt-0.5">
                Changes update live across the storefront immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                  WHATSAPP NUMBER (DIGITS ONLY)
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                />
              </div>
              <div>
                <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                  STUDIO EMAIL
                </label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                />
              </div>
              <div>
                <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                  PRIMARY PHONE
                </label>
                <input
                  type="text"
                  value={settings.phone_primary}
                  onChange={(e) => setSettings({ ...settings, phone_primary: e.target.value })}
                  className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                />
              </div>
              <div>
                <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                  SECONDARY PHONE
                </label>
                <input
                  type="text"
                  value={settings.phone_secondary}
                  onChange={(e) => setSettings({ ...settings, phone_secondary: e.target.value })}
                  className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#0D0C0B]/15">
              <p className="font-micro text-[9.5px] font-bold mb-3">DELIVERY FEES (GHS)</p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">ACCRA</label>
                  <input
                    type="number"
                    value={settings.delivery_accra_ghs}
                    onChange={(e) =>
                      setSettings({ ...settings, delivery_accra_ghs: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    OUTSIDE ACCRA
                  </label>
                  <input
                    type="number"
                    value={settings.delivery_ghana_ghs}
                    onChange={(e) =>
                      setSettings({ ...settings, delivery_ghana_ghs: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    WORLDWIDE DHL
                  </label>
                  <input
                    type="number"
                    value={settings.delivery_worldwide_ghs}
                    onChange={(e) =>
                      setSettings({ ...settings, delivery_worldwide_ghs: e.target.value })
                    }
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#0D0C0B]/15">
              <p className="font-micro text-[9.5px] font-bold mb-3">
                CURRENCY RATES (PER 1 GHS)
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">USD</label>
                  <input
                    type="number"
                    step="0.001"
                    value={settings.rate_usd}
                    onChange={(e) => setSettings({ ...settings, rate_usd: e.target.value })}
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">GBP</label>
                  <input
                    type="number"
                    step="0.001"
                    value={settings.rate_gbp}
                    onChange={(e) => setSettings({ ...settings, rate_gbp: e.target.value })}
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">EUR</label>
                  <input
                    type="number"
                    step="0.001"
                    value={settings.rate_eur}
                    onChange={(e) => setSettings({ ...settings, rate_eur: e.target.value })}
                    className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#0D0C0B]/15">
              <label className="block font-micro text-[9px] text-[#433F3A] mb-1">
                OPTIONAL TOP ANNOUNCEMENT BANNER (LEAVE BLANK TO HIDE)
              </label>
              <input
                type="text"
                value={settings.announcement_text || ''}
                onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                placeholder="e.g. Free Accra delivery on orders over GHS 2,000"
                className="w-full h-10 px-3 border border-[#0D0C0B]/30 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="h-12 px-7 bg-[#0D0C0B] text-white hover:bg-[#B92828] transition-colors font-micro text-[10.5px] font-bold cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'SAVING...' : 'SAVE SETTINGS LIVE →'}
            </button>
          </form>
        )}
      </main>

      {/* ==================== MODAL: ADD / EDIT PRODUCT ==================== */}
      {editingProduct && (
        <div
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#F2EFEA] border border-[#0D0C0B]/20 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-[#0D0C0B]/15 flex items-center justify-between bg-white">
              <h3 className="font-grotesque text-xl font-bold">
                {editingProduct._isNew ? 'Add New Product' : `Edit — ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-8 h-8 border border-[#0D0C0B]/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    SECTION *
                  </label>
                  <select
                    value={editingProduct.section}
                    disabled={!editingProduct._isNew}
                    onChange={(e) => {
                      const sec = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        section: sec,
                        is_custom_only: sec === 'agbada' || sec === 'kaftan',
                      });
                    }}
                    className="w-full h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs"
                  >
                    {SECTIONS.filter((s) => s.key !== 'all').map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    PRICE (GHS)
                  </label>
                  <input
                    type="number"
                    disabled={
                      editingProduct.section === 'agbada' ||
                      editingProduct.section === 'kaftan' ||
                      editingProduct.is_custom_only
                    }
                    value={editingProduct.price_ghs ?? ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price_ghs: e.target.value })
                    }
                    placeholder={
                      editingProduct.section === 'agbada' || editingProduct.section === 'kaftan'
                        ? 'Made to Order'
                        : '1500'
                    }
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm disabled:bg-[#E6E2DA]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                  PRODUCT NAME *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    SUBTITLE / CATEGORY
                  </label>
                  <input
                    type="text"
                    value={editingProduct.subtitle || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                    }
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                    COLLECTION / PALETTE
                  </label>
                  <input
                    type="text"
                    value={
                      editingProduct.section === 'agbada' || editingProduct.section === 'kaftan'
                        ? editingProduct.palette || ''
                        : editingProduct.collection || ''
                    }
                    onChange={(e) =>
                      setEditingProduct(
                        editingProduct.section === 'agbada' || editingProduct.section === 'kaftan'
                          ? { ...editingProduct, palette: e.target.value }
                          : { ...editingProduct, collection: e.target.value }
                      )
                    }
                    className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-micro text-[8.5px] text-[#433F3A] mb-1">
                  DESCRIPTION / STORY
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#0D0C0B]/30 text-xs"
                />
              </div>

              {/* Photo Upload from Phone Camera / Gallery */}
              <div className="bg-white border border-[#0D0C0B]/15 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-micro text-[8.5px] font-bold">MAIN PHOTO *</span>
                  <label className="h-8 px-3 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[8.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{uploadingImg ? 'UPLOADING...' : 'UPLOAD FROM DEVICE'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFileUpload(e.target.files?.[0], 'image_url')}
                    />
                  </label>
                </div>

                {editingProduct.image_url && (
                  <img
                    src={editingProduct.image_url}
                    alt=""
                    className="h-28 w-auto object-contain bg-[#F2EFEA] p-1"
                  />
                )}

                <input
                  type="text"
                  required
                  value={editingProduct.image_url}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, image_url: e.target.value })
                  }
                  placeholder="/assets/... or uploaded URL"
                  className="w-full h-9 px-2.5 bg-[#F6F4EF] border border-[#0D0C0B]/20 text-xs"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#0D0C0B]/15 bg-white flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 px-4 border border-[#0D0C0B]/30 font-micro text-[9.5px] font-bold cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={savingProduct || uploadingImg}
                className="h-10 px-6 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[9.5px] font-bold cursor-pointer disabled:opacity-50"
              >
                {savingProduct ? 'SAVING...' : 'SAVE TO LIVE STORE →'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: ADD WALK-IN FITTING ==================== */}
      {newWalkinOpen && (
        <div
          onClick={() => setNewWalkinOpen(false)}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleAddWalkin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#F2EFEA] border border-[#0D0C0B]/20 shadow-2xl p-6 space-y-3.5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#0D0C0B]/15">
              <h3 className="font-grotesque text-xl font-bold">Log Walk-In Custom Fitting</h3>
              <button
                type="button"
                onClick={() => setNewWalkinOpen(false)}
                className="w-8 h-8 border border-[#0D0C0B]/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={walkinForm.request_type}
                onChange={(e) => setWalkinForm({ ...walkinForm, request_type: e.target.value })}
                className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs"
              >
                <option value="agbada">AGBADA</option>
                <option value="kaftan">KAFTAN</option>
                <option value="groomsmen">GROOMSMEN</option>
                <option value="styling">PERSONAL STYLING</option>
              </select>
              <input
                type="date"
                value={walkinForm.event_date}
                onChange={(e) => setWalkinForm({ ...walkinForm, event_date: e.target.value })}
                className="h-10 px-2.5 bg-white border border-[#0D0C0B]/30 text-xs"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Client Name *"
              value={walkinForm.client_name}
              onChange={(e) => setWalkinForm({ ...walkinForm, client_name: e.target.value })}
              className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
            />
            <input
              type="tel"
              placeholder="Client Phone / WhatsApp"
              value={walkinForm.client_phone}
              onChange={(e) => setWalkinForm({ ...walkinForm, client_phone: e.target.value })}
              className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Outfit / Design Name *"
              value={walkinForm.design_name}
              onChange={(e) => setWalkinForm({ ...walkinForm, design_name: e.target.value })}
              className="w-full h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Quoted Price (GHS)"
                value={walkinForm.quoted_ghs}
                onChange={(e) => setWalkinForm({ ...walkinForm, quoted_ghs: e.target.value })}
                className="h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
              />
              <input
                type="number"
                placeholder="Deposit Paid (GHS)"
                value={walkinForm.deposit_paid_ghs}
                onChange={(e) =>
                  setWalkinForm({ ...walkinForm, deposit_paid_ghs: e.target.value })
                }
                className="h-10 px-3 bg-white border border-[#0D0C0B]/30 text-sm"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Measurements & tailoring notes..."
              value={walkinForm.notes}
              onChange={(e) => setWalkinForm({ ...walkinForm, notes: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-[#0D0C0B]/30 text-sm"
            />

            <button
              type="submit"
              className="w-full h-11 bg-[#0D0C0B] text-white hover:bg-[#B92828] font-micro text-[10px] font-bold cursor-pointer"
            >
              SAVE FITTING RECORD →
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
