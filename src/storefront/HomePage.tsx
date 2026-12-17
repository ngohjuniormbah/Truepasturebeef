'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ContactForm } from '../components/ContactForm';
import { GallerySection } from '../components/GallerySection';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';

const FAQS = [
  {
    q: 'Are TruePastureBeefs cattle and chickens truly pasture-raised?',
    a: 'Yes. Every head of cattle is 100% grass-fed and grass-finished on open American pastures without grain feedlots or added hormones, and our pasture-raised chickens forage outdoors on clover and native grasses with zero cages or routine antibiotics.',
  },
  {
    q: 'How do you ship fresh-frozen beef, steaks, and chicken across the United States?',
    a: 'All beef cuts and pasture-raised chicken packs are individually vacuum-sealed, flash-frozen at peak freshness, and packed in recyclable insulated liners with dry ice. Orders ship Monday through Wednesday for 2-day arrival across all 48 contiguous U.S. states.',
  },
  {
    q: 'Why do you dry-age your steaks for 21 to 28 days and air-chill your chicken?',
    a: 'Controlled dry-aging allows natural enzymes to tenderize steak muscle fibers while moisture evaporates slowly, concentrating savory depth. For poultry, air-chilling prevents retained water weight so pasture chicken roasts golden and pan-sears crisp.',
  },
  {
    q: 'Where are your partner ranches and poultry pastures located?',
    a: 'We partner directly with family-owned farms practicing rotational grazing in the Nebraska Sandhills, Montana Gallatin Valley, Kansas Flint Hills, Texas Panhandle, Ozark Pastures in Missouri, and Virginia’s Shenandoah Valley.',
  },
];

export function HomePage() {
  const { products, reviews } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return (featured.length > 0 ? featured : products).slice(0, 6);
  }, [products]);

  const homeStructuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Store',
        name: 'TruePastureBeefs',
        description:
          'Online butcher shop selling 100% grass-fed American beef, dry-aged steaks, and pasture-raised chicken shipped cold nationwide across the USA.',
        areaServed: 'US',
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: String(Math.max(1, reviews.length)),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
    [reviews.length]
  );

  return (
    <>
      <SeoHead
        title="TruePastureBeefs – Grass-Fed Beef, Steaks & Pasture Chicken"
        description="Shop 100% grass-fed American beef, 28-day dry-aged steaks, and air-chilled pasture-raised chicken. USDA-inspected and shipped cold across the USA."
        path="/"
        structuredData={homeStructuredData}
      />

      {/* Section 1: Centered Storefront Hero */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="relative overflow-hidden bg-[#1A0604]">
          <Image
            src="/images/cuts/strip-steaks.webp"
            alt="Strip steaks arranged on a wooden board"
            fill
            priority
            sizes="100vw"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#2A0905]/70 via-[#380D07]/60 to-[#140402]/80"
          />

          <div className="relative max-w-[920px] mx-auto px-6 py-24 sm:py-32 lg:py-36 text-center flex flex-col items-center justify-center">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white leading-[1.1] mb-5">
              100% Grass-Fed Beef, Dry-Aged Steaks &amp; Pasture Chicken.
            </h1>
            <p className="text-base sm:text-lg text-white/90 max-w-xl mx-auto leading-relaxed mb-8">
              Hand-trimmed American ranch steaks, ground beef, roasts, and air-chilled pasture-raised chicken delivered frozen to your door across the USA.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/shop"
                className="px-7 py-3.5 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full whitespace-nowrap"
              >
                Shop Beef &amp; Chicken
              </Link>
              <Link
                href="/about"
                className="px-6 py-3.5 text-sm font-semibold bg-white text-[#0A0A0A] hover:bg-[#F4F4F5] rounded-full whitespace-nowrap"
              >
                Our Ranch Standards
              </Link>
            </div>
          </div>
        </div>

        {/* Two-Paragraph Ranch Standards Summary */}
        <div className="border-t border-[#E5E5E5] bg-white">
          <div className="max-w-[1000px] mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <p className="text-sm text-[#3F3F46] leading-relaxed">
              Every beef and steak cut from TruePastureBeefs is 100% grass-finished on open American grasslands with zero grain, zero feedlots, and zero added hormones, while our pasture-raised chickens forage freely outdoors. Beef primal cuts are 28-day dry-aged on the bone and poultry is air-chilled for clean tenderness and natural flavor.
            </p>
            <p className="text-sm text-[#3F3F46] leading-relaxed">
              All harvests take place in USDA-inspected facilities across traceable single-ranch lots from verified U.S. beef herds and heritage poultry pastures.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Cuts Grid */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A]">
              Featured Grass-Fed Beef, Steaks &amp; Chicken
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/shop"
              className="inline-block px-6 py-3 text-xs font-semibold bg-[#0A0A0A] text-white hover:bg-[#262626] rounded-full whitespace-nowrap"
            >
              View Full Catalog
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="shipping-heading" className="border-y border-[#E5E2DB] bg-[#F8F7F3]">
        <div className="mx-auto grid max-w-[1200px] gap-5 px-6 py-12 md:grid-cols-2 md:items-center md:gap-12 lg:py-16">
          <h2 id="shipping-heading" className="font-display text-3xl font-bold leading-tight text-[#0A0A0A] sm:text-4xl">
            We ship almost everywhere in the U.S.
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-[#3F3F46]">
            We deliver across the 48 contiguous states. After you place your order, we’ll send you a quote that includes shipping. Your shipping fee depends on your delivery address and the total weight of the meat you order.
          </p>
        </div>
      </section>

      {/* Section 3: Craftsmanship & SEO FAQ */}
      <section className="py-16 lg:py-20 border-t border-[#E5E5E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-5">
            <div className="relative w-full h-full min-h-[320px] bg-[#F7F7F7] rounded-[4px] overflow-hidden">
              <Image
                src="/images/cuts/boneless-ribeye-steaks.webp"
                alt="Boneless ribeye steaks beside a butcher’s knife"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div className="space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] leading-tight">
                Honest Beef, Steaks &amp; Chicken Without Supermarket Middlemen
              </h2>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                TruePastureBeefs sells 100% grass-fed American beef, dry-aged steaks, and pasture-raised chicken directly from partner family farms to households and independent kitchens across the United States. You can order individual ribeyes, strips, ground beef, chicken breasts, or whole roasting birds by exact weight with zero mandatory subscriptions.
              </p>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                Every beef and poultry cut is hand-trimmed in USDA-inspected facilities, individually vacuum-sealed, and flash-frozen at peak quality. We pack each shipment in recyclable insulated liners with dry ice and dispatch Monday through Wednesday for reliable 2-day delivery across all 48 contiguous states.
              </p>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                For restaurants, butcher partners, and families seeking whole-cut beef or bulk pasture chicken allocations, our fulfillment desk arranges direct lot reservations with clear per-pound pricing from harvest to doorstep arrival.
              </p>
            </div>

            <div className="border-t border-[#E5E5E5] pt-6">
              <h3 className="text-base font-bold uppercase tracking-wider text-[#0A0A0A] mb-4">
                Common Questions About Beef, Steaks &amp; Chicken Delivery
              </h3>
              <div className="divide-y divide-[#E5E5E5]">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.q} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full text-left flex items-center justify-between gap-4 bg-transparent p-0 text-base font-semibold text-[#0A0A0A] hover:text-[#D4381E] rounded-none"
                      >
                        <span>{faq.q}</span>
                        <span className="text-sm font-mono shrink-0 text-[#52525B]">
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-base text-[#52525B] leading-relaxed">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Heritage & Track Record ("How We Have Been Doing This") */}
      <section className="py-16 lg:py-20 border-t border-[#E5E5E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] leading-tight">
              Three Generations of Doing Ranching the Hard Way
            </h2>
            <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
              For decades before direct-to-door meat became a trend, our partner ranching families in Nebraska, Montana, Kansas, Texas, and the Ozarks raised cattle and heritage poultry at nature’s pace on perennial prairie grass. Instead of rushing herds or flocks inside confined houses, we rotate pastures every season so the land regenerates naturally.
            </p>
            <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
              Over the years we built our own USDA-inspected cutting schedules, 28-day bone-in dry-aging rooms for steaks, air-chill lines for pasture-raised chicken, and cold-chain dry-ice fulfillment so families across the country receive butcher-grade beef and poultry with full single-lot traceability.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative w-full h-full min-h-[300px] bg-[#F7F7F7] rounded-[4px] overflow-hidden">
              <Image
                src="/images/hero_pasture_cattle_1796357058511.webp"
                alt="Multi-generational Black Angus herd grazing native American prairie grasslands"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Customer Reviews */}
      {reviews.length > 0 && (
        <section className="py-16 lg:py-20 border-t border-[#E5E5E5] bg-white">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A]">
                Customer Reviews Across the USA
              </h2>
              <p className="text-base text-[#52525B]">
                4.9 / 5 Average Rating &middot; Verified Cold-Chain Deliveries of Grass-Fed Beef, Steaks &amp; Chicken
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {reviews.map((review) => {
                const starCount = Math.max(1, Math.min(5, Math.round(review.rating || 5)));
                return (
                  <article
                    key={review.id}
                    className="border border-[#E5E5E5] rounded-[4px] p-7 bg-white flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <div className="text-xs">
                        <span
                          className="font-bold text-[#D4381E] tracking-wider"
                          aria-label={`${starCount} out of 5 stars`}
                        >
                          {'★'.repeat(starCount)}
                        </span>
                      </div>
                      <p className="text-base text-[#3F3F46] leading-relaxed">
                        &ldquo;{review.quote.replace(/^[“"]|[”"]$/g, '')}&rdquo;
                      </p>
                    </div>

                    <div className="border-t border-[#F0F0F0] pt-4">
                      <p className="text-sm font-semibold text-[#0A0A0A]">{review.author}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <GallerySection />

      {/* Section 7: Home Contact Section */}
      <section className="py-16 lg:py-20 border-t border-[#E5E5E5] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] mb-3 leading-tight">
                Contact Our Ranch Fulfillment Desk
              </h2>
              <p className="text-base text-[#52525B] leading-relaxed">
                Have a question about dry-aged steaks, pasture-raised chicken packs, or restaurant wholesale pricing? Message our Nebraska dispatch team directly below.
              </p>
            </div>

            <div className="border-t border-[#E5E5E5] pt-6 space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1">
                  Customer &amp; Wholesale Support
                </p>
                <p className="font-medium text-[#0A0A0A]">orders@truepasturebeefs.com</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1">
                  Cold-Chain Dispatch Schedule
                </p>
                <p className="text-[#52525B]">Monday – Wednesday, 8:00 AM – 4:00 PM CST</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1">
                  Fulfillment Center
                </p>
                <p className="text-[#52525B]">Omaha Cold Storage &amp; Butcher Dispatch, NE</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#E5E5E5] rounded-[4px] p-6 sm:p-8 bg-white">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
