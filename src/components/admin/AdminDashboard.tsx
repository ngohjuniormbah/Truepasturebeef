'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { PRODUCT_IMAGE_PRESETS } from '../../data/seedProducts';
import { formatCurrency } from '../../lib/format';
import type { Order, OrderStatus, Product, ProductInput, Review, ReviewInput } from '../../types/store';

type AdminOrder = Order & { createdAt: string };
type Section = 'overview' | 'products' | 'orders' | 'reviews';
type ProductDraft = ProductInput;
type ReviewDraft = Required<ReviewInput>;

const nav: Array<{ id: Section; label: string; mark: string }> = [
  { id: 'overview', label: 'Overview', mark: '⌂' },
  { id: 'products', label: 'Products', mark: '▦' },
  { id: 'orders', label: 'Orders', mark: '↗' },
  { id: 'reviews', label: 'Reviews', mark: '★' },
];
const categories: ProductInput['category'][] = ['Steaks', 'Ground & Burgers', 'Roasts & Brisket', 'Pasture Boxes', 'Pasture Chicken'];
const statuses: OrderStatus[] = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

const emptyProduct: ProductDraft = {
  slug: '', name: '', category: 'Steaks', cutType: '', weightOz: 16, weightLabel: '16 oz',
  priceCents: 0, stock: 0, agingDays: 0, ranchOrigin: '', shortDescription: '', description: '',
  cookingGuide: '', imageUrl: PRODUCT_IMAGE_PRESETS[0].url, featured: false, inStock: true,
};
const emptyReview: ReviewDraft = { author: '', rating: 5, quote: '', status: 'draft' };

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(path, { ...options, headers, credentials: 'same-origin', cache: 'no-store' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof payload.error === 'string' ? payload.error : 'That change could not be saved.');
  return payload as T;
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function slugify(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);
}

function fieldClass() {
  return 'mt-1.5 w-full rounded-xl border border-[#DEDEDE] bg-white px-3.5 py-2.5 text-sm text-[#161616] placeholder:text-[#9BA49B] focus:border-[#D4381E] focus:outline-none focus:ring-2 focus:ring-[#D4381E]/15';
}

function Pill({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'green' | 'amber' | 'red' }) {
  const styles = {
    neutral: 'bg-[#F1F2EF] text-[#626C62]',
    green: 'bg-[#E5F1E8] text-[#356342]',
    amber: 'bg-[#FFF2D7] text-[#8A5B12]',
    red: 'bg-[#FCE8E6] text-[#9E3F33]',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${styles[tone]}`}>{children}</span>;
}

export function AdminDashboard() {
  const [section, setSection] = useState<Section>('overview');
  const [phase, setPhase] = useState<'checking' | 'login' | 'ready'>('checking');
  const [username, setUsername] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [productEditor, setProductEditor] = useState<{ id?: string; draft: ProductDraft } | null>(null);
  const [reviewEditor, setReviewEditor] = useState<{ id?: string; draft: ReviewDraft } | null>(null);
  const [orderFilter, setOrderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [openProductMenuId, setOpenProductMenuId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setBusy(true);
    try {
      const [productRows, orderRows, reviewRows] = await Promise.all([
        apiRequest<Product[]>('/api/admin/products'),
        apiRequest<AdminOrder[]>('/api/admin/orders'),
        apiRequest<Review[]>('/api/admin/reviews'),
      ]);
      setProducts(productRows);
      setOrders(orderRows);
      setReviews(reviewRows);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Dashboard data could not be loaded.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    let live = true;
    const check = async () => {
      try {
        const response = await apiRequest<{ username: string }>('/api/admin/session');
        if (live) {
          setAccountEmail(response.username || 'Admin');
          setPhase('ready');
          void loadData();
        }
      } catch (error) {
        if (live) {
          setPhase('login');
          if (error instanceof Error && error.message !== 'Sign in to continue.') setMessage(error.message);
        }
      }
    };
    void check();
    return () => { live = false; };
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => (categoryFilter === 'All' || product.category === categoryFilter) && (!query || `${product.name} ${product.category} ${product.slug}`.toLowerCase().includes(query)));
  }, [products, search, categoryFilter]);
  const filteredOrders = useMemo(() => orders.filter((order) => orderFilter === 'all' || order.status === orderFilter), [orders, orderFilter]);
  const pendingOrders = orders.filter((order) => order.status === 'pending').length;
  const lowStock = products.filter((product) => product.stock <= 5 || !product.inStock).length;
  const publishedReviews = reviews.filter((review) => review.status === 'published').length;

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const admin = await apiRequest<{ username: string }>('/api/admin/session', { method: 'POST', body: JSON.stringify({ username: username.trim(), password }) });
      setAccountEmail(admin.username || username);
      setPhase('ready');
      setPassword('');
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not sign you in.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await fetch('/api/admin/session', { method: 'DELETE', credentials: 'same-origin' });
    setProducts([]); setOrders([]); setReviews([]); setPhase('login'); setMessage('');
  };

  const openProductEditor = (product?: Product) => {
    if (product) {
      const { id: productId, ...draft } = product;
      setProductEditor({ id: productId, draft });
    } else setProductEditor({ draft: { ...emptyProduct } });
    setMessage('');
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!productEditor) return;
    setBusy(true); setMessage('');
    try {
      const product = productEditor.id
        ? await apiRequest<Product>(`/api/admin/products/${encodeURIComponent(productEditor.id)}`, { method: 'PATCH', body: JSON.stringify(productEditor.draft) })
        : await apiRequest<Product>('/api/admin/products', { method: 'POST', body: JSON.stringify(productEditor.draft) });
      setProducts((current) => productEditor.id ? current.map((item) => item.id === product.id ? product : item) : [product, ...current]);
      setProductEditor(null);
      setMessage(productEditor.id ? 'Product updated.' : 'Product added to the catalog.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Product could not be saved.'); }
    finally { setBusy(false); }
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete “${product.name}” from the catalog?`)) return;
    try {
      await apiRequest(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: 'DELETE' });
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setMessage('Product deleted.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Product could not be deleted.'); }
  };

  const uploadImage = async (file?: File) => {
    if (!file || !productEditor) return;
    setBusy(true); setMessage('Uploading product photo…');
    try {
      const form = new FormData(); form.set('file', file);
      const result = await apiRequest<{ imageUrl: string }>('/api/admin/product-images', { method: 'POST', body: form });
      setProductEditor((current) => current ? { ...current, draft: { ...current.draft, imageUrl: result.imageUrl } } : current);
      setMessage('Photo uploaded. Save the product to apply it.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Photo upload failed.'); }
    finally { setBusy(false); }
  };

  const changeOrderStatus = async (order: AdminOrder, status: OrderStatus) => {
    const previous = order.status;
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status } : item));
    try {
      await apiRequest(`/api/admin/orders/${encodeURIComponent(order.id)}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setMessage(`Order ${order.orderNumber} marked ${status}.`);
    } catch (error) {
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: previous } : item));
      setMessage(error instanceof Error ? error.message : 'Order status could not be updated.');
    }
  };

  const saveReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewEditor) return;
    setBusy(true); setMessage('');
    try {
      const review = reviewEditor.id
        ? await apiRequest<Review>(`/api/admin/reviews/${encodeURIComponent(reviewEditor.id)}`, { method: 'PATCH', body: JSON.stringify(reviewEditor.draft) })
        : await apiRequest<Review>('/api/admin/reviews', { method: 'POST', body: JSON.stringify(reviewEditor.draft) });
      setReviews((current) => reviewEditor.id ? current.map((item) => item.id === review.id ? review : item) : [review, ...current]);
      setReviewEditor(null);
      setMessage(reviewEditor.id ? 'Review updated.' : 'Review saved.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Review could not be saved.'); }
    finally { setBusy(false); }
  };

  const toggleReview = async (review: Review) => {
    const draft: ReviewDraft = { author: review.author, rating: review.rating, quote: review.quote, status: review.status === 'published' ? 'draft' : 'published' };
    try {
      const updated = await apiRequest<Review>(`/api/admin/reviews/${encodeURIComponent(review.id)}`, { method: 'PATCH', body: JSON.stringify(draft) });
      setReviews((current) => current.map((item) => item.id === updated.id ? updated : item));
      setMessage(updated.status === 'published' ? 'Review published on the storefront.' : 'Review moved to drafts.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Review status could not be changed.'); }
  };

  const deleteReview = async (review: Review) => {
    if (!window.confirm(`Delete the review from ${review.author}?`)) return;
    try {
      await apiRequest(`/api/admin/reviews/${encodeURIComponent(review.id)}`, { method: 'DELETE' });
      setReviews((current) => current.filter((item) => item.id !== review.id));
      setMessage('Review deleted.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Review could not be deleted.'); }
  };

  if (phase === 'checking') {
    return <div className="flex min-h-screen items-center justify-center bg-[#F4F3EE] text-sm text-[#637066]">Opening your ranch dashboard…</div>;
  }

  if (phase === 'login') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F3EE] px-5 py-12 text-[#161616]">
        <div className="w-full max-w-[440px] rounded-[26px] border border-[#E5E5E5] bg-white p-7 shadow-[0_20px_60px_rgba(41,53,44,0.08)] sm:p-9">
          <Link href="/" className="mb-8 inline-flex items-center" aria-label="TruePastureBeefs home">
            <Image src="/truepasturebeefs-logo.svg" alt="TruePastureBeefs" width={560} height={120} className="h-auto w-[190px]" priority />
          </Link>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#9A4A30]">Ranch operations</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Admin sign in</h1>
          <p className="mt-2 text-sm leading-6 text-[#6B756B]">Manage products, customer orders, and the reviews shown in your store.</p>
          <form onSubmit={signIn} className="mt-7 space-y-4">
            <label className="block text-sm font-semibold">Username<input className={fieldClass()} type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
            <label className="block text-sm font-semibold">Password<input className={fieldClass()} type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            {message && <p role="alert" className="rounded-xl bg-[#FFF4E3] px-3.5 py-3 text-sm leading-5 text-[#79500D]">{message}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-[#0A0A0A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in securely'}</button>
          </form>
          <Link href="/" className="mt-6 inline-block text-sm font-semibold text-[#687368] hover:text-[#0A0A0A]">← Back to storefront</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F3F3] text-[#161616] lg:flex">
      <aside className="z-20 flex w-full shrink-0 flex-col bg-[#101010] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[232px]">
        <div className="flex items-center justify-between px-5 py-5 lg:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F0846F]">TruePastureBeefs</p>
            <p className="mt-1 text-sm font-semibold text-white/90">Store admin</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4381E] text-sm font-bold text-white">TP</span>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-4 lg:pt-8">
          <p className="hidden px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 lg:block">Workspace</p>
          {nav.map((item) => (
            <button key={item.id} type="button" onClick={() => { setSection(item.id); setMessage(''); }} className={`flex shrink-0 items-center gap-3 rounded-lg border-l-[3px] px-3 py-2.5 text-left text-sm font-medium transition-colors lg:w-full ${section === item.id ? 'border-[#D4381E] bg-white text-[#D4381E]' : 'border-transparent text-white/75 hover:bg-white/10 hover:text-white'}`}>
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center text-base">{item.mark}</span>{item.label}
              {item.id === 'orders' && pendingOrders > 0 && <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${section === item.id ? 'bg-[#D4381E] text-white' : 'bg-white/15 text-white'}`}>{pendingOrders}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-white/10 p-4 lg:block">
          <Link href="/" className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"><span aria-hidden="true">↗</span> View storefront</Link>
          <div className="flex items-center gap-3 rounded-lg bg-white/[0.06] p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4381E] text-xs font-bold text-white">{accountEmail.slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{accountEmail}</p><p className="mt-0.5 text-[10px] text-white/50">Administrator</p></div>
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="rounded-lg bg-transparent px-2 py-1 text-lg text-white/60 hover:bg-white/10 hover:text-white">↪</button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6E6E6] bg-white/95 px-5 py-3 backdrop-blur lg:px-9">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#D4381E]">Store management</p>
            <p className="mt-0.5 text-sm font-semibold text-[#252525]">{accountEmail}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void loadData()} disabled={busy} className="rounded-lg border border-[#E2E2E2] bg-white px-3 py-2 text-xs font-semibold text-[#343434] hover:bg-[#F7F7F7] disabled:opacity-50">↻ <span className="hidden sm:inline">Refresh</span></button>
            <button type="button" onClick={signOut} className="rounded-lg border border-[#E2E2E2] bg-white px-3 py-2 text-xs font-semibold text-[#343434] hover:bg-[#F7F7F7] lg:hidden">Sign out</button>
          </div>
        </header>

        <main className="mx-auto max-w-[1450px] px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#171717] sm:text-[34px]">{section === 'overview' ? 'Dashboard' : nav.find((item) => item.id === section)?.label}</h1>
              <p className="mt-2 text-sm text-[#777777]">{section === 'overview' ? 'A clear view of your store, orders, and stock.' : section === 'products' ? 'Manage products, categories, and inventory.' : section === 'orders' ? 'Review customer details and move orders through fulfillment.' : 'Choose which customer stories appear on your storefront.'}</p>
            </div>
            {section === 'products' && <button type="button" onClick={() => openProductEditor()} className="rounded-lg bg-[#D4381E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#B82E17]">＋ Add product</button>}
            {section === 'reviews' && <button type="button" onClick={() => { setMessage(''); setReviewEditor({ draft: { ...emptyReview } }); }} className="rounded-lg bg-[#D4381E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#B82E17]">＋ Add review</button>}
          </div>

          {message && <div role="status" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-[#E5D9BD] bg-[#FFF9E9] px-4 py-3 text-sm text-[#705624]"><p>{message}</p><button type="button" aria-label="Dismiss message" onClick={() => setMessage('')} className="rounded-full bg-transparent px-1 text-lg leading-none">×</button></div>}
          {busy && <div className="mb-4 h-1 overflow-hidden rounded-full bg-[#E5E7E0]"><div className="h-full w-1/3 animate-pulse rounded-full bg-[#78917B]" /></div>}

          {section === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Active products" value={products.filter((product) => product.inStock).length} note={`${products.length} total in catalog`} mark="▦" />
                <StatCard title="Orders to review" value={pendingOrders} note="Waiting for your team" mark="↗" tone={pendingOrders ? 'amber' : 'green'} />
                <StatCard title="Stock attention" value={lowStock} note="Out of stock or 5 units and under" mark="!" tone={lowStock ? 'amber' : 'green'} />
                <StatCard title="Published reviews" value={publishedReviews} note={`${reviews.length - publishedReviews} kept as drafts`} mark="★" />
              </div>
              <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
                <section className="overflow-hidden rounded-2xl border border-[#E3E3E3] bg-white">
                  <div className="flex items-center justify-between border-b border-[#ECECEC] px-5 py-4"><div><h2 className="font-semibold">Recent orders</h2><p className="mt-0.5 text-xs text-[#858585]">Latest customer requests</p></div><button type="button" onClick={() => setSection('orders')} className="rounded-lg bg-transparent px-2 py-1 text-xs font-semibold text-[#D4381E] hover:bg-[#F5F5F5]">View all →</button></div>
                  {orders.slice(0, 5).length ? <div className="divide-y divide-[#EEEEEE]">{orders.slice(0, 5).map((order) => <OrderSummary key={order.id} order={order} onClick={() => setSection('orders')} />)}</div> : <EmptyState title="No orders yet" detail="New customer orders will show up here." />}
                </section>
                <section className="rounded-2xl border border-[#E3E3E3] bg-white p-5">
                  <div className="flex items-center justify-between"><div><h2 className="font-semibold">Catalog health</h2><p className="mt-0.5 text-xs text-[#858585]">Stock across your products</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF2EA] text-lg text-[#55705A]">⌁</span></div>
                  <div className="mt-6 flex items-end justify-between"><span className="text-4xl font-bold tracking-tight">{products.length}</span><span className="text-xs text-[#777777]">products</span></div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EDEFE9]"><div className="h-full rounded-full bg-[#758F73]" style={{ width: `${products.length ? Math.max(6, (products.filter((product) => product.inStock && product.stock > 0).length / products.length) * 100) : 0}%` }} /></div>
                  <div className="mt-4 flex justify-between text-xs"><span className="text-[#666666]">Available</span><span className="font-semibold">{products.filter((product) => product.inStock && product.stock > 0).length} items</span></div>
                  <div className="mt-5 rounded-xl bg-[#F7F6F1] px-4 py-3 text-xs leading-5 text-[#666666]">{lowStock ? `${lowStock} product${lowStock === 1 ? '' : 's'} need a stock review.` : 'Your catalog is in good shape. Keep stock counts current as orders are fulfilled.'}</div>
                  <button type="button" onClick={() => setSection('products')} className="mt-4 rounded-lg bg-transparent px-1 py-1 text-xs font-semibold text-[#D4381E] hover:bg-[#F5F5F5]">Manage products →</button>
                </section>
              </div>
              <section className="mt-6 rounded-2xl border border-[#E3E3E3] bg-white p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A4A30]">Quick actions</p><h2 className="mt-1 text-lg font-semibold">What would you like to update?</h2></div><div className="flex flex-wrap gap-2"><button onClick={() => { setSection('products'); openProductEditor(); }} className="rounded-xl border border-[#DEE2DA] bg-white px-3.5 py-2.5 text-xs font-semibold hover:bg-[#F7F8F5]">＋ Add a product</button><button onClick={() => setSection('orders')} className="rounded-xl border border-[#DEE2DA] bg-white px-3.5 py-2.5 text-xs font-semibold hover:bg-[#F7F8F5]">↗ Review orders</button><button onClick={() => setSection('reviews')} className="rounded-xl border border-[#DEE2DA] bg-white px-3.5 py-2.5 text-xs font-semibold hover:bg-[#F7F8F5]">★ Manage reviews</button></div></div></section>
            </>
          )}

          {section === 'products' && (
            <section className="overflow-hidden rounded-xl border border-[#E3E3E3] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
              <div className="flex flex-col gap-4 border-b border-[#ECECEC] px-4 pb-0 pt-5 sm:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-semibold text-[#202020]">Products <span className="ml-1 rounded-full bg-[#F1F1F1] px-2 py-0.5 text-[10px] font-medium text-[#777]">{products.length}</span></h2>
                    <p className="mt-1 text-xs text-[#858585]">Manage your beef, steaks, and pasture chicken.</p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label className="relative block w-full sm:w-[230px]">
                      <span className="sr-only">Search products</span>
                      <input className="w-full rounded-md border border-[#DEDEDE] bg-white py-2 pl-9 pr-3 text-xs text-[#242424] placeholder:text-[#999] focus:border-[#D4381E] focus:outline-none focus:ring-2 focus:ring-[#D4381E]/10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name" />
                      <span className="pointer-events-none absolute left-3 top-1.5 text-sm text-[#929292]">⌕</span>
                    </label>
                    <button type="button" onClick={() => openProductEditor()} className="rounded-md bg-[#D4381E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B82E17]">＋ Add new item</button>
                  </div>
                </div>
                <div className="flex gap-5 overflow-x-auto" role="tablist" aria-label="Filter products by category">
                  {['All', ...categories].map((category) => (
                    <button key={category} type="button" role="tab" aria-selected={categoryFilter === category} onClick={() => setCategoryFilter(category)} className={'shrink-0 border-b-2 px-0.5 pb-2.5 text-xs font-semibold transition-colors ' + (categoryFilter === category ? 'border-[#D4381E] text-[#D4381E]' : 'border-transparent text-[#777] hover:text-[#222]')}>{category}{category === 'All' ? ' (' + products.length + ')' : ''}</button>
                  ))}
                </div>
              </div>
              {filteredProducts.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-[#FBFBFB] text-[10px] uppercase tracking-[0.1em] text-[#777]">
                      <tr><th className="px-5 py-3.5 font-semibold">Product</th><th className="px-3 py-3.5 font-semibold">Item ID</th><th className="px-3 py-3.5 font-semibold">Category</th><th className="px-3 py-3.5 font-semibold">Price</th><th className="px-3 py-3.5 font-semibold">Ranch</th><th className="px-3 py-3.5 font-semibold">Stock</th><th className="px-5 py-3.5 text-right font-semibold">Action</th></tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEEEEE]">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="transition-colors hover:bg-[#FFFDFC]">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <img src={product.imageUrl} alt="" className="h-10 w-12 rounded-md bg-[#F1F1F1] object-cover" />
                              <div className="max-w-[250px]"><p className="truncate text-xs font-semibold text-[#272727]">{product.name}</p><p className="mt-1 truncate text-[10px] text-[#888]">{product.weightLabel} · {product.cutType}</p></div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-[11px] text-[#777]">#{product.id.slice(0, 8).toUpperCase()}</td>
                          <td className="px-3 py-3 text-[11px] text-[#555]">{product.category}</td>
                          <td className="px-3 py-3 text-xs font-semibold tabular-nums text-[#2A2A2A]">{formatCurrency(product.priceCents)}</td>
                          <td className="px-3 py-3 text-[11px] text-[#666]">{product.ranchOrigin}</td>
                          <td className="px-3 py-3"><span className="text-xs font-semibold text-[#333]">{product.stock}</span><span className="ml-1 text-[10px] text-[#888]">units</span><div className="mt-1"><Pill tone={product.inStock && product.stock > 0 ? 'green' : 'red'}>{product.inStock && product.stock > 0 ? 'Available' : 'Sold out'}</Pill></div></td>
                          <td className="px-5 py-3 text-right">
                            <div className="relative inline-block">
                              <button type="button" aria-label={'Actions for ' + product.name} aria-expanded={openProductMenuId === product.id} onClick={() => setOpenProductMenuId(openProductMenuId === product.id ? null : product.id)} className="rounded-md bg-transparent px-2 py-1 text-lg leading-none text-[#666] hover:bg-[#F2F2F2]">···</button>
                              {openProductMenuId === product.id && <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-md border border-[#E5E5E5] bg-white p-1 text-left shadow-lg"><button type="button" onClick={() => { setOpenProductMenuId(null); openProductEditor(product); }} className="w-full rounded px-3 py-2 text-left text-xs text-[#333] hover:bg-[#F5F5F5]">Edit product details</button><button type="button" onClick={() => { setOpenProductMenuId(null); void deleteProduct(product); }} className="w-full rounded px-3 py-2 text-left text-xs font-medium text-[#C4311C] hover:bg-[#FFF2EF]">Delete product</button></div>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="No matching products" detail="Try another search or choose a different category." />}
            </section>
          )}

          {section === 'orders' && (
            <section className="overflow-hidden rounded-2xl border border-[#E3E3E3] bg-white">
              <div className="flex flex-col gap-3 border-b border-[#ECECEC] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div><h2 className="font-semibold">Order desk <span className="ml-1 text-xs font-medium text-[#888888]">{orders.length}</span></h2><p className="mt-0.5 text-xs text-[#858585]">Open an order for customer and delivery details.</p></div><label className="text-xs font-semibold text-[#798379]">Status <select className="ml-2 rounded-lg border border-[#DEDEDE] bg-white px-3 py-2 text-xs font-semibold text-[#333333]" value={orderFilter} onChange={(event) => setOrderFilter(event.target.value)}><option value="all">All orders</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label></div>
              {filteredOrders.length ? <div className="divide-y divide-[#EEF0EA]">{filteredOrders.map((order) => <article key={order.id} className="px-4 py-4 sm:px-5"><div className="flex flex-col justify-between gap-3 md:flex-row md:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{order.orderNumber}</h3><StatusPill status={order.status} /></div><p className="mt-1 text-sm text-[#666666]">{order.customerName} <span className="mx-1 text-[#CBD0C8]">·</span>{dateLabel(order.createdAt)}</p><p className="mt-1 text-xs text-[#888888]">{Array.isArray(order.items) ? order.items.map((item) => `${item.quantity} × ${item.name}`).join(' · ') : 'Order items'}</p></div><div className="flex flex-wrap items-center gap-3"><div className="mr-1 text-right"><p className="font-bold tabular-nums">{formatCurrency(order.totalCents)}</p><p className="text-[10px] uppercase tracking-wide text-[#888888]">Order total</p></div><select aria-label={`Update ${order.orderNumber} status`} value={order.status} onChange={(event) => void changeOrderStatus(order, event.target.value as OrderStatus)} className="rounded-lg border border-[#DEDEDE] bg-white px-3 py-2 text-xs font-semibold capitalize text-[#333333]">{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></div></div><details className="group mt-3"><summary className="w-fit cursor-pointer list-none rounded-lg bg-[#F7F7F7] px-3 py-2 text-xs font-semibold text-[#687568] hover:bg-[#F2F2F2]">Customer and delivery details <span className="ml-1 text-[#889288] group-open:hidden">＋</span><span className="ml-1 hidden text-[#889288] group-open:inline">−</span></summary><div className="mt-3 grid gap-3 rounded-xl bg-[#F8F9F6] p-4 text-xs text-[#666666] sm:grid-cols-2 lg:grid-cols-3"><div><p className="font-semibold text-[#292929]">Contact</p><p className="mt-1">{order.customerEmail}</p><p>{order.customerPhone}</p></div><div><p className="font-semibold text-[#292929]">Delivery address</p><p className="mt-1">{order.shippingAddress}</p><p>{order.city}, {order.state} {order.zipCode}</p></div><div><p className="font-semibold text-[#292929]">Payment & notes</p><p className="mt-1">{order.paymentMethod}</p><p>{order.deliveryNotes || 'No delivery notes'}</p></div></div></details></article>)}</div> : <EmptyState title="No orders in this view" detail="Customer orders will appear as soon as they are submitted." />}
            </section>
          )}

          {section === 'reviews' && (
            <section className="overflow-hidden rounded-2xl border border-[#E3E3E3] bg-white">
              <div className="border-b border-[#ECECEC] px-5 py-4"><h2 className="font-semibold">Customer stories <span className="ml-1 text-xs font-medium text-[#888888]">{reviews.length}</span></h2><p className="mt-0.5 text-xs text-[#858585]">Only published reviews are shown on the home page.</p></div>
              {reviews.length ? <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{reviews.map((review) => <article key={review.id} className="flex flex-col rounded-xl border border-[#E7E9E2] bg-[#FEFEFC] p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{review.author}</p><p className="mt-1 text-sm tracking-[0.12em] text-[#AE8145]">{'★'.repeat(review.rating)}<span className="text-[#E6E0D4]">{'★'.repeat(5 - review.rating)}</span></p></div><Pill tone={review.status === 'published' ? 'green' : 'neutral'}>{review.status || 'draft'}</Pill></div><p className="mt-4 flex-1 text-sm leading-6 text-[#666666]">“{review.quote}”</p><div className="mt-4 flex flex-wrap gap-1 border-t border-[#EFF0EB] pt-3"><button onClick={() => { setMessage(''); setReviewEditor({ id: review.id, draft: { author: review.author, rating: review.rating, quote: review.quote, status: review.status || 'draft' } }); }} className="rounded-lg bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[#D4381E] hover:bg-[#F5F5F5]">Edit</button><button onClick={() => void toggleReview(review)} className="rounded-lg bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[#555555] hover:bg-[#F5F5F5]">{review.status === 'published' ? 'Move to drafts' : 'Publish'}</button><button onClick={() => void deleteReview(review)} className="ml-auto rounded-lg bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[#A35E51] hover:bg-[#FFF1EE]">Delete</button></div></article>)}</div> : <EmptyState title="No reviews yet" detail="Add your first customer review and choose whether to publish it." />}
            </section>
          )}
        </main>
      </div>

      {productEditor && <ProductModal editor={productEditor} busy={busy} error={message} onClose={() => setProductEditor(null)} onSave={saveProduct} onChange={(draft) => setProductEditor((current) => current ? { ...current, draft } : current)} onUpload={uploadImage} />}
      {reviewEditor && <ReviewModal editor={reviewEditor} busy={busy} error={message} onClose={() => setReviewEditor(null)} onSave={saveReview} onChange={(draft) => setReviewEditor((current) => current ? { ...current, draft } : current)} />}
    </div>
  );
}

function StatCard({ title, value, note, mark, tone = 'green' }: { title: string; value: number; note: string; mark: string; tone?: 'green' | 'amber' }) {
  return <article className="rounded-2xl border border-[#E3E3E3] bg-white p-5"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-[#555555]">{title}</p><span className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${tone === 'amber' ? 'bg-[#FFF3DF] text-[#A2752E]' : 'bg-[#EDF2E9] text-[#58725D]'}`}>{mark}</span></div><p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">{value}</p><p className="mt-1.5 text-xs text-[#888888]">{note}</p></article>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="px-5 py-14 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F3F3] text-xl text-[#D4381E]">✳</span><h3 className="mt-3 text-sm font-semibold">{title}</h3><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[#888888]">{detail}</p></div>;
}

function OrderSummary({ order, onClick }: { order: AdminOrder; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 rounded-none bg-white px-5 py-3.5 text-left hover:bg-[#FCFCFA]"><div className="min-w-0"><div className="flex items-center gap-2"><p className="truncate text-sm font-semibold">{order.customerName}</p><StatusPill status={order.status} /></div><p className="mt-1 truncate text-xs text-[#888888]">{order.orderNumber} · {dateLabel(order.createdAt)}</p></div><div className="shrink-0 text-right"><p className="text-sm font-bold tabular-nums">{formatCurrency(order.totalCents)}</p><p className="mt-1 text-[10px] uppercase tracking-wide text-[#888888]">{Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0} items</p></div></button>;
}

function StatusPill({ status }: { status: string }) {
  const tone = status === 'pending' ? 'amber' : status === 'cancelled' ? 'red' : status === 'delivered' ? 'green' : 'neutral';
  return <Pill tone={tone}>{status}</Pill>;
}

function ProductModal({ editor, busy, error, onClose, onSave, onChange, onUpload }: {
  editor: { id?: string; draft: ProductDraft }; busy: boolean; error: string; onClose: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void; onChange: (draft: ProductDraft) => void; onUpload: (file?: File) => void;
}) {
  const { draft } = editor;
  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => onChange({ ...draft, [key]: value });
  const [slugTouched, setSlugTouched] = useState(Boolean(editor.id));
  const updateName = (name: string) => onChange({ ...draft, name, ...(!slugTouched && !editor.id ? { slug: slugify(name) } : {}) });
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#142018]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><form onSubmit={onSave} className="flex max-h-[96vh] w-full max-w-[860px] flex-col overflow-hidden rounded-t-3xl bg-[#FBFBF8] shadow-2xl sm:rounded-3xl"><header className="flex items-center justify-between border-b border-[#E7E8E1] bg-white px-5 py-4 sm:px-7"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A4A30]">Catalog management</p><h2 id="product-modal-title" className="mt-1 text-lg font-bold">{editor.id ? 'Edit product' : 'Add a product'}</h2></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full bg-[#F2F3EF] px-3 py-1 text-xl text-[#657166] hover:bg-[#E7EAE3]">×</button></header><div className="overflow-y-auto px-5 py-5 sm:px-7"><div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
    <label className="block text-xs font-semibold">Product name<input className={fieldClass()} value={draft.name} onChange={(event) => updateName(event.target.value)} required /></label>
    <label className="block text-xs font-semibold">URL slug<input className={fieldClass()} value={draft.slug} onChange={(event) => { setSlugTouched(true); set('slug', slugify(event.target.value)); }} required placeholder="grass-fed-ribeye" /></label>
    <label className="block text-xs font-semibold">Category<select className={fieldClass()} value={draft.category} onChange={(event) => set('category', event.target.value as ProductInput['category'])}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
    <label className="block text-xs font-semibold">Cut / product type<input className={fieldClass()} value={draft.cutType} onChange={(event) => set('cutType', event.target.value)} required /></label>
    <label className="block text-xs font-semibold">Price (USD)<input className={fieldClass()} type="number" min="0" step="0.01" value={(draft.priceCents / 100).toFixed(2)} onChange={(event) => set('priceCents', Math.round(Number(event.target.value) * 100))} required /></label>
    <label className="block text-xs font-semibold">Inventory units<input className={fieldClass()} type="number" min="0" step="1" value={draft.stock} onChange={(event) => set('stock', Number(event.target.value))} required /></label>
    <label className="block text-xs font-semibold">Weight (ounces)<input className={fieldClass()} type="number" min="0.1" step="0.1" value={draft.weightOz} onChange={(event) => set('weightOz', Number(event.target.value))} required /></label>
    <label className="block text-xs font-semibold">Weight label<input className={fieldClass()} value={draft.weightLabel} onChange={(event) => set('weightLabel', event.target.value)} required placeholder="16 oz (1 lb)" /></label>
    <label className="block text-xs font-semibold">Ranch / origin<input className={fieldClass()} value={draft.ranchOrigin} onChange={(event) => set('ranchOrigin', event.target.value)} required /></label>
    <label className="block text-xs font-semibold">Dry-aging days<input className={fieldClass()} type="number" min="0" step="1" value={draft.agingDays} onChange={(event) => set('agingDays', Number(event.target.value))} required /></label>
    <label className="block text-xs font-semibold md:col-span-2">Short card description<input className={fieldClass()} value={draft.shortDescription} onChange={(event) => set('shortDescription', event.target.value)} required maxLength={220} /></label>
    <label className="block text-xs font-semibold md:col-span-2">Product description<textarea className={`${fieldClass()} min-h-24 resize-y`} value={draft.description} onChange={(event) => set('description', event.target.value)} required /></label>
    <label className="block text-xs font-semibold md:col-span-2">Cooking guide<textarea className={`${fieldClass()} min-h-20 resize-y`} value={draft.cookingGuide} onChange={(event) => set('cookingGuide', event.target.value)} required /></label>
    <div className="md:col-span-2"><p className="text-xs font-semibold">Product photo</p><div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto]"><div className="flex items-center gap-3 rounded-xl border border-[#E2E5DC] bg-white p-2.5"><img src={draft.imageUrl} alt="" className="h-14 w-16 rounded-lg bg-[#F0F0EA] object-cover" /><div className="min-w-0 flex-1"><select className="w-full bg-transparent text-xs font-medium text-[#333333] outline-none" value={PRODUCT_IMAGE_PRESETS.some((image) => image.url === draft.imageUrl) ? draft.imageUrl : 'uploaded'} onChange={(event) => { if (event.target.value !== 'uploaded') set('imageUrl', event.target.value); }}><option value="uploaded">Uploaded photo</option>{PRODUCT_IMAGE_PRESETS.map((image) => <option key={image.url} value={image.url}>{image.label}</option>)}</select><p className="mt-1 truncate text-[10px] text-[#99A198]">Choose a store image or upload a new one</p></div></div><label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-[#BFC7BA] bg-[#F8F9F5] px-4 py-3 text-xs font-semibold text-[#526555] hover:bg-[#F0F3EC]">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { void onUpload(event.target.files?.[0]); event.currentTarget.value = ''; }} /></label></div></div>
    <label className="flex items-center gap-2 rounded-xl border border-[#E2E5DC] bg-white px-3.5 py-3 text-xs font-semibold"><input type="checkbox" checked={draft.inStock} onChange={(event) => set('inStock', event.target.checked)} className="accent-[#526E55]" /> Available to order</label>
    <label className="flex items-center gap-2 rounded-xl border border-[#E2E5DC] bg-white px-3.5 py-3 text-xs font-semibold"><input type="checkbox" checked={draft.featured} onChange={(event) => set('featured', event.target.checked)} className="accent-[#A17A40]" /> Feature on home page</label>
  </div>{error && <p role="alert" className="mt-4 rounded-xl bg-[#FFF1EE] px-3.5 py-3 text-sm text-[#9E3F33]">{error}</p>}</div><footer className="flex justify-end gap-2 border-t border-[#E7E8E1] bg-white px-5 py-4 sm:px-7"><button type="button" onClick={onClose} className="rounded-xl border border-[#DDE1D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#637064] hover:bg-[#F6F7F3]">Cancel</button><button disabled={busy} className="rounded-xl bg-[#D4381E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B82E17] disabled:opacity-50">{busy ? 'Saving…' : editor.id ? 'Save changes' : 'Add product'}</button></footer></form></div>;
}

function ReviewModal({ editor, busy, error, onClose, onSave, onChange }: {
  editor: { id?: string; draft: ReviewDraft }; busy: boolean; error: string; onClose: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void; onChange: (draft: ReviewDraft) => void;
}) {
  const { draft } = editor;
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#142018]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="review-modal-title"><form onSubmit={onSave} className="w-full max-w-[540px] rounded-t-3xl bg-[#FBFBF8] shadow-2xl sm:rounded-3xl"><header className="flex items-center justify-between border-b border-[#E7E8E1] bg-white px-5 py-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A4A30]">Customer stories</p><h2 id="review-modal-title" className="mt-1 text-lg font-bold">{editor.id ? 'Edit review' : 'Add a review'}</h2></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-full bg-[#F2F3EF] px-3 py-1 text-xl text-[#657166] hover:bg-[#E7EAE3]">×</button></header><div className="space-y-4 px-5 py-5"><label className="block text-xs font-semibold">Customer name<input className={fieldClass()} value={draft.author} onChange={(event) => onChange({ ...draft, author: event.target.value })} required /></label><label className="block text-xs font-semibold">Rating<select className={fieldClass()} value={draft.rating} onChange={(event) => onChange({ ...draft, rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? '' : 's'}</option>)}</select></label><label className="block text-xs font-semibold">Review<textarea className={`${fieldClass()} min-h-32 resize-y`} value={draft.quote} onChange={(event) => onChange({ ...draft, quote: event.target.value })} required minLength={10} maxLength={1500} /></label><label className="block text-xs font-semibold">Visibility<select className={fieldClass()} value={draft.status} onChange={(event) => onChange({ ...draft, status: event.target.value as ReviewDraft['status'] })}><option value="draft">Draft — hidden from storefront</option><option value="published">Published — show on home page</option></select></label>{error && <p role="alert" className="rounded-xl bg-[#FFF1EE] px-3.5 py-3 text-sm text-[#9E3F33]">{error}</p>}</div><footer className="flex justify-end gap-2 border-t border-[#E7E8E1] bg-white px-5 py-4"><button type="button" onClick={onClose} className="rounded-xl border border-[#DDE1D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#637064] hover:bg-[#F6F7F3]">Cancel</button><button disabled={busy} className="rounded-xl bg-[#D4381E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B82E17] disabled:opacity-50">{busy ? 'Saving…' : 'Save review'}</button></footer></form></div>;
}
