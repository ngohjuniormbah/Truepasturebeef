import { SEED_PRODUCTS, ADDITIONAL_CUT_IDS } from '../data/seedProducts';
import { Product, ProductInput } from '../types/store';

type ProductRow = Record<string, unknown>;

export function productFromRow(row: ProductRow): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: row.category as Product['category'],
    cutType: String(row.cut_type),
    weightOz: Number(row.weight_oz),
    weightLabel: String(row.weight_label),
    priceCents: Number(row.price_cents),
    stock: Number(row.stock),
    agingDays: Number(row.aging_days),
    ranchOrigin: String(row.ranch_origin),
    shortDescription: String(row.short_description),
    description: String(row.description),
    cookingGuide: String(row.cooking_guide),
    imageUrl: String(row.image_url),
    featured: Boolean(row.featured),
    inStock: Boolean(row.in_stock),
  };
}

export function productToRow(product: ProductInput & { id?: string }) {
  return {
    ...(product.id ? { id: product.id } : {}),
    slug: product.slug,
    name: product.name,
    category: product.category,
    cut_type: product.cutType,
    weight_oz: product.weightOz,
    weight_label: product.weightLabel,
    price_cents: product.priceCents,
    stock: product.stock,
    aging_days: product.agingDays,
    ranch_origin: product.ranchOrigin,
    short_description: product.shortDescription,
    description: product.description,
    cooking_guide: product.cookingGuide,
    image_url: product.imageUrl,
    featured: product.featured,
    in_stock: product.inStock,
  };
}

export async function loadCatalog(supabase: NonNullable<ReturnType<typeof import('./supabase-server').getSupabaseAdmin>>) {
  const key = 'supplied_photo_catalog_v1';
  const { data: marker, error: readError } = await supabase.from('store_settings').select('key').eq('key', key).maybeSingle();
  if (readError) throw readError;
  if (!marker) {
    const { error } = await supabase.from('products').upsert(SEED_PRODUCTS.map(productToRow), { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
    const { error: writeError } = await supabase.from('store_settings').upsert({ key, value: 'true' }, { onConflict: 'key' });
    if (writeError) throw writeError;
  }
  const priceKey = 'retail_unit_prices_v1';
  const { data: pricesApplied, error: priceReadError } = await supabase.from('store_settings').select('key').eq('key', priceKey).maybeSingle();
  if (priceReadError) throw priceReadError;
  if (!pricesApplied) {
    for (const product of SEED_PRODUCTS) {
      const { error } = await supabase.from('products')
        .update({ price_cents: product.priceCents, weight_label: product.weightLabel, weight_oz: product.weightOz })
        .eq('id', product.id).eq('price_cents', 0).eq('weight_label', 'Size confirmed with your quote');
      if (error) throw error;
    }
    const { error } = await supabase.from('store_settings').upsert({ key: priceKey, value: 'true' }, { onConflict: 'key' });
    if (error) throw error;
  }
  const expansionKey = 'butcher_counter_expansion_v1';
  const { data: expanded, error: expansionReadError } = await supabase.from('store_settings')
    .select('key').eq('key', expansionKey).maybeSingle();
  if (expansionReadError) throw expansionReadError;
  if (!expanded) {
    const additions = SEED_PRODUCTS.filter((product) => ADDITIONAL_CUT_IDS.has(product.id));
    const { error: insertError } = await supabase.from('products')
      .upsert(additions.map(productToRow), { onConflict: 'id', ignoreDuplicates: true });
    if (insertError) throw insertError;
    for (const product of SEED_PRODUCTS.filter((item) => item.imageUrl.startsWith('/images/butcher/') && !ADDITIONAL_CUT_IDS.has(item.id))) {
      const { error } = await supabase.from('products').update({ image_url: product.imageUrl })
        .eq('id', product.id).eq('image_url', '/images/cuts/' + product.slug + '.webp');
      if (error) throw error;
    }
    const { error } = await supabase.from('store_settings').upsert({ key: expansionKey, value: 'true' }, { onConflict: 'key' });
    if (error) throw error;
  }
  const { data, error } = await supabase.from('products').select('*').like('id', 'catalog-%').order('name');
  if (error) throw error;
  return (data ?? []).map(productFromRow);
}

export async function storefrontCatalog() {
  const { getSupabaseAdmin } = await import('./supabase-server');
  const supabase = getSupabaseAdmin();
  if (!supabase) return SEED_PRODUCTS;
  try {
    return await loadCatalog(supabase);
  } catch {
    return SEED_PRODUCTS;
  }
}
