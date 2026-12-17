import type { MetadataRoute } from 'next';
import { storefrontCatalog } from '../lib/catalog-data';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://truepasturebeefs.com';
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl.replace(/\/$/, '');
  const pages: MetadataRoute.Sitemap = ['', '/shop', '/about', '/contact'].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.6,
  }));

  const slugs = (await storefrontCatalog()).map(({ slug }) => slug);

  return [
    ...pages,
    ...slugs.map((slug) => ({
      url: `${base}/shop/${encodeURIComponent(slug)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
