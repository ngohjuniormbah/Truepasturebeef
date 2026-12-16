import { SEED_PRODUCTS } from '../data/seedProducts';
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
  let { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
  if (error) throw error;

  const { data: seedMarker, error: markerError } = await supabase
    .from('store_settings')
    .select('key')
    .eq('key', 'catalog_seeded')
    .maybeSingle();
  if (markerError) throw markerError;

  if (!seedMarker) {
    if (!data?.length) {
      const { error: seedError } = await supabase
        .from('products')
        .upsert(SEED_PRODUCTS.map((product) => productToRow(product)), { onConflict: 'id' });
      if (seedError) throw seedError;
      ({ data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false }));
      if (error) throw error;
    }
    const { error: markerWriteError } = await supabase
      .from('store_settings')
      .upsert({ key: 'catalog_seeded', value: 'true' }, { onConflict: 'key' });
    if (markerWriteError) throw markerWriteError;
  }
  return (data ?? []).map((row) => productFromRow(row as ProductRow));
}
