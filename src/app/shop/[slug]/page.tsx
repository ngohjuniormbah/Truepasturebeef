import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { SEED_PRODUCTS } from '../../../data/seedProducts';
import { formatCurrency } from '../../../lib/format';
import { productFromRow } from '../../../lib/catalog-data';
import { getSupabasePublic } from '../../../lib/supabase-server';
import type { Product } from '../../../types/store';
import { ProductActions } from './ProductActions';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://truepasturebeefs.com';
export const revalidate = 300;

const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const supabase = getSupabasePublic();
  if (!supabase) return SEED_PRODUCTS.find((product) => product.slug === slug) ?? null;

  try {
    const { data, error } = await supabase.from('products').select('*').eq('slug', slug).maybeSingle();
    if (error) throw error;
    if (data) return productFromRow(data as Record<string, unknown>);
  } catch {
    return SEED_PRODUCTS.find((product) => product.slug === slug) ?? null;
  }
  return null;
});

export async function generateStaticParams() {
  return SEED_PRODUCTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Product Not Found', robots: { index: false, follow: true } };

  return {
    title: `${product.name} | ${product.category}`,
    description: product.shortDescription,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description: product.shortDescription,
      url: `${siteUrl}/shop/${product.slug}`,
      images: [{ url: product.imageUrl }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const productUrl = `${siteUrl}/shop/${product.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.id,
    image: product.imageUrl.startsWith('http') ? product.imageUrl : `${siteUrl}${product.imageUrl}`,
    category: product.category,
    brand: { '@type': 'Brand', name: 'TruePastureBeefs' },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'USD',
      price: (product.priceCents / 100).toFixed(2),
      availability: product.inStock && product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };

  return (
    <section className="bg-white py-10 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <div className="mx-auto max-w-6xl px-6">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#52525B]">
          <Link href="/" className="hover:text-[#D4381E]">Home</Link><span className="px-2">/</span>
          <Link href="/shop" className="hover:text-[#D4381E]">Shop</Link><span className="px-2">/</span>
          <span aria-current="page" className="text-[#0A0A0A]">{product.name}</span>
        </nav>
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div className="relative aspect-square overflow-hidden rounded border border-[#E5E5E5] bg-[#F7F7F7]">
            <Image src={product.imageUrl} alt={`${product.name} — ${product.cutType}`} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="py-2">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#8A4B2B]">{product.category} · {product.ranchOrigin}</p>
            <h1 className="font-display text-3xl font-bold leading-tight text-[#0A0A0A] sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-sm text-[#52525B]">{product.weightLabel}{product.agingDays > 0 ? ` · ${product.agingDays}-day dry-aged` : ''}</p>
            <p className="mt-5 text-2xl font-bold text-[#0A0A0A]">{formatCurrency(product.priceCents)}</p>
            <p className="mt-5 leading-relaxed text-[#3F3F46]">{product.description}</p>
            <ProductActions product={product} />
            <dl className="mt-9 grid gap-4 border-t border-[#E5E5E5] pt-6 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-[#0A0A0A]">Ranch origin</dt><dd className="mt-1 text-[#52525B]">{product.ranchOrigin}</dd></div>
              <div><dt className="font-semibold text-[#0A0A0A]">Availability</dt><dd className="mt-1 text-[#52525B]">{product.inStock && product.stock > 0 ? 'In stock' : 'Currently sold out'}</dd></div>
            </dl>
            <div className="mt-7 border-t border-[#E5E5E5] pt-6">
              <h2 className="font-semibold text-[#0A0A0A]">Butcher preparation guide</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{product.cookingGuide}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
