'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

const galleryItems = [
  { src: '/images/hero_pasture_cattle_1796357058511.webp', alt: 'Black Angus cattle grazing open prairie', caption: 'Raised on open American pastures', size: 'short' },
  { src: '/images/hero_dark_steak_bg_1796392054905.webp', alt: 'Grass-fed steaks ready for the grill', caption: 'From ranch to table', size: 'tall' },
  { src: '/images/cut_ribeye_steak_1796357058047.webp', alt: 'Marbled bone-in ribeye steak', caption: '28-day dry-aged cuts', size: 'short' },
  { src: '/images/available/butcher-at-work.webp', alt: 'Hands carving steak on a wooden board', caption: 'Carving the steak', size: 'tall' },
  { src: '/images/cut_whole_chicken_1797333168964.webp', alt: 'Pasture-raised whole chicken', caption: 'Pasture-raised poultry', size: 'short' },
  { src: '/images/cut_ny_strip_1796357059903.webp', alt: 'New York strip steaks from partner ranches', caption: 'Good food, raised with care', size: 'tall' },
  { src: '/images/available/steak-on-the-board.webp', alt: 'Bone-in beef steak and fresh herbs beside a carving knife', caption: 'The butcher’s board', size: 'short' },
  { src: '/images/available/whole-chicken.webp', alt: 'Whole chicken with vegetables and herbs on a dark board', caption: 'Whole chicken, ready for the oven', size: 'tall' },
  { src: '/images/available/beef-steaks.webp', alt: 'Thick raw beef steaks with rosemary on a platter', caption: 'Steaks with rosemary', size: 'short' },
] as const;

export function GallerySection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const close = useCallback(() => setSelectedIndex(null), []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') setSelectedIndex((index) => index === null ? 0 : (index + 1) % galleryItems.length);
      if (event.key === 'ArrowLeft') setSelectedIndex((index) => index === null ? 0 : (index + galleryItems.length - 1) % galleryItems.length);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedIndex, close]);

  return (
    <>
      <section aria-labelledby="gallery-heading" className="border-t border-[#E5E5E5] bg-[#F8F7F3] py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8B5E36]">A look at the ranch</p>
            <h2 id="gallery-heading" className="font-display text-3xl font-bold text-[#0A0A0A] sm:text-4xl">Raised with care. Shared at the table.</h2>
            <p className="mt-3 text-base text-[#52525B]">A few moments from the pastures, butcher room, and the cuts we send your way.</p>
          </div>
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {galleryItems.map((item, index) => (
              <button
                type="button"
                key={item.src}
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image: ${item.caption}`}
                className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl bg-[#E5E2DB] p-0 text-left shadow-sm"
              >
                <div className={`relative w-full ${item.size === 'tall' ? 'h-[360px] sm:h-[420px]' : 'h-[210px] sm:h-[230px]'}`}>
                  <Image src={item.src} alt={item.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-4 pb-4 pt-12">
                    <span className="text-sm font-medium text-white">{item.caption}</span>
                  </div>
                  <span className="absolute right-3 top-3 rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">View photo</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#10100F]/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery"
          onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
        >
          <button type="button" onClick={close} aria-label="Close gallery" className="absolute right-5 top-5 z-10 rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20">Close <span aria-hidden="true">×</span></button>
          <button type="button" onClick={() => setSelectedIndex((selectedIndex + galleryItems.length - 1) % galleryItems.length)} aria-label="Previous photo" className="absolute left-3 top-1/2 z-10 rounded-full bg-white/10 px-4 py-3 text-white hover:bg-white/20 sm:left-6">‹</button>
          <figure className="w-full max-w-5xl">
            <div className="relative mx-auto h-[65vh] max-h-[720px] w-full">
              <Image src={galleryItems[selectedIndex].src} alt={galleryItems[selectedIndex].alt} fill sizes="90vw" className="object-contain" priority />
            </div>
            <figcaption className="mt-4 text-center text-sm text-white/80">{galleryItems[selectedIndex].caption} <span className="ml-2 text-white/45">{selectedIndex + 1} / {galleryItems.length}</span></figcaption>
          </figure>
          <button type="button" onClick={() => setSelectedIndex((selectedIndex + 1) % galleryItems.length)} aria-label="Next photo" className="absolute right-3 top-1/2 z-10 rounded-full bg-white/10 px-4 py-3 text-white hover:bg-white/20 sm:right-6">›</button>
        </div>
      )}
    </>
  );
}
