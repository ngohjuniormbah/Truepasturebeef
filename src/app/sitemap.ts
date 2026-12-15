import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://truepasturebeefs.com';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/shop', '/about', '/contact'].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.6,
  }));
}
