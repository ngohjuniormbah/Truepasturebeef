'use client';

import Image from 'next/image';
import Link from 'next/link';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Our American Ranches & Pastures | TruePastureBeefs"
        description="Learn how TruePastureBeefs raises 100% grass-fed cattle and pasture-raised heritage chickens on rotational U.S. pastures with USDA harvesting."
        path="/about"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'About TruePastureBeefs',
          description:
            'Our commitment to 100% grass-fed American beef, dry-aged steaks, pasture-raised chicken, and nationwide cold-chain delivery.',
        }}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          {/* Editorial Intro Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch pb-14 border-b border-[#E5E5E5]">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#0A0A0A]">
                Born on Open American Grasslands, Never Feedlots.
              </h1>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                TruePastureBeefs was built to keep a direct bond between family ranchers and households that care where their food comes from. Rather than raising cattle in grain feedlots or chickens in confinement houses, our partner farms keep every herd and flock on open perennial pastures for life.
              </p>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                Daily rotational grazing gives prairie grasses time to recover deep root systems, building healthy soil alongside nutrient-rich steaks, ground beef, and pasture-raised chicken.
              </p>
              <div className="pt-2">
                <Link
                  href="/shop"
                  className="inline-block px-7 py-3.5 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full"
                >
                  Explore Beef &amp; Chicken Cuts
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full h-full min-h-[300px] bg-[#F7F7F7] rounded-[4px] overflow-hidden">
                <Image
                  src="/images/hero_pasture_cattle_1796357058511.webp"
                  alt="TruePastureBeefs Black Angus cattle on sunlit prairie pasture"
                  className="w-full h-full object-cover"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>

          {/* Partner Grasslands Summary */}
          <div className="py-14 border-b border-[#E5E5E5]">
            <div className="max-w-[960px] mx-auto space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] text-center">
                Partner Grasslands &amp; Poultry Pastures Across the USA
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                  Our bone-in ribeyes and coarse ground beef come from the Nebraska Sandhills, where native prairie grasses support slow marbling, alongside high-altitude Gallatin Valley herds in Montana known for tender filet mignon and Kansas Flint Hills strip loins.
                </p>
                <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                  Our whole packer briskets are raised across open rangeland in the Texas Panhandle, while our pasture-raised chicken breasts, thighs, and whole roasting birds forage freely across rotational clover pastures in Missouri’s Ozarks and Virginia’s Shenandoah Valley.
                </p>
              </div>
            </div>
          </div>

          {/* Butcher & Dry-Aging Standards */}
          <div className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5">
              <div className="relative w-full h-full min-h-[300px] bg-[#F7F7F7] rounded-[4px] overflow-hidden">
                <Image
                  src="/images/ranch_butcher_craft_1796357061550.webp"
                  alt="Master butcher inspecting dry-aged beef cuts in temperature-controlled room"
                  className="w-full h-full object-cover"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] leading-tight">
                USDA-Inspected Harvest, Dry-Aged Steaks &amp; Air-Chilled Poultry
              </h2>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                Low-stress ranch handling preserves natural tenderness from pasture to harvest. At regional USDA-inspected facilities, beef primal sections dry-age up to 28 days while pasture-raised poultry is air-chilled without retained water.
              </p>
              <p className="text-base sm:text-lg text-[#3F3F46] leading-relaxed">
                Every steak, beef pack, and chicken cut is hand-trimmed, individually vacuum-sealed, and flash-frozen at -20°F before shipping Monday through Wednesday in insulated dry-ice cartons across all 48 contiguous states.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
