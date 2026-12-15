'use client';

import { useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { Product, ProductCategory } from '../types/store';

const CATEGORIES: Array<'All Cuts' | ProductCategory> = [
  'All Cuts',
  'Steaks',
  'Ground & Burgers',
  'Roasts & Brisket',
  'Pasture Chicken',
  'Pasture Boxes',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const { products, catalogLoading } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All Cuts' | ProductCategory>('All Cuts');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All Cuts' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.cutType.toLowerCase().includes(q) ||
        p.ranchOrigin.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceCents - b.priceCents);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceCents - a.priceCents);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selectedCategory, searchQuery, sortBy]);

  const shopStructuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'TruePastureBeefs Grass-Fed American Beef Catalog',
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: product.name,
          description: product.shortDescription,
          brand: { '@type': 'Brand', name: 'TruePastureBeefs' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: (product.priceCents / 100).toFixed(2),
            availability:
              product.inStock && product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        },
      })),
    }),
    [products]
  );

  return (
    <>
      <SeoHead
        title="Shop Grass-Fed Beef, Steaks & Chicken | TruePastureBeefs USA"
        description="Order 100% grass-fed ribeye, filet mignon, New York strip, ground beef, and pasture-raised chicken online. Shipped cold across the USA."
        path="/shop"
        structuredData={shopStructuredData}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto pb-10 mb-10 border-b border-[#E5E5E5]">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] mb-3">
              Shop Grass-Fed Beef, Steaks &amp; Pasture Chicken
            </h1>
            <p className="text-base text-[#52525B] leading-relaxed">
              Every cut is USDA-inspected, vacuum-sealed, and shipped in dry-ice packaging across all 48 contiguous U.S. states, with free shipping over $175.
            </p>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#D4381E] text-white'
                        : 'bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cut or ranch origin..."
                aria-label="Search beef cuts"
                className="px-3.5 py-2 text-sm border border-[#D4D4D8] rounded-[4px] bg-white min-w-[220px]"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort beef cuts"
                className="px-3.5 py-2 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {catalogLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="border border-[#E5E5E5] rounded-[4px] h-96 bg-[#F7F7F7]"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="border border-[#E5E5E5] rounded-[4px] py-16 px-6 text-center space-y-4">
              <h2 className="font-display text-2xl font-bold">No cuts match your filter.</h2>
              <p className="text-sm text-[#52525B]">
                Try clearing your search or selecting All Cuts to browse every available pasture cut.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All Cuts');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
