import type { MetadataRoute } from 'next';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { getSupabasePublic } from '../lib/supabase-server';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://truepasturebeefs.com';
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl.replace(/\/$/, '');
  const pages: MetadataRoute.Sitemap = ['', '/shop', '/about', '/contact'].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.6,
  }));

  let slugs = SEED_PRODUCTS.map(({ slug }) => slug);
  const supabase = getSupabasePublic();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('products').select('slug');
      if (error) throw error;
      if (data?.length) slugs = data.map((row) => String(row.slug));
    } catch {
      // Keep the seeded sitemap available while the database is temporarily unreachable.
    }
  }

  return [
    ...pages,
    ...slugs.map((slug) => ({
      url: `${base}/shop/${encodeURIComponent(slug)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
