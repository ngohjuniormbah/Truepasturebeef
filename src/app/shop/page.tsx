import type { Metadata } from 'next';
import Link from 'next/link';
import { ShopPage } from '../../storefront/ShopPage';
import catalog from '../../../public/images/available/catalog.json';

export const metadata: Metadata = {
  title: 'Shop Grass-Fed Beef, Steaks & Chicken',
  description: 'Browse 100% grass-fed ribeye, filet mignon, New York strip, ground beef, pasture boxes, and pasture-raised chicken.',
  alternates: { canonical: '/shop' },
};

export default function Page() {
  return <>
    <div className="mx-auto max-w-[1200px] px-6 pt-6"><a className="text-sm font-semibold underline underline-offset-4" href="#available-cuts">See available beef and chicken cuts ↓</a></div>
    <ShopPage />
    <section id="available-cuts" className="mx-auto max-w-[1200px] scroll-mt-24 px-6 pb-16">
      <h2 className="font-display text-3xl font-bold mb-2">Available beef and chicken cuts</h2>
      <Link href="/contact" className="text-sm underline underline-offset-4">Ask about prices and pack sizes</Link>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {catalog.photos.filter(cut => !cut.galleryOnly).map(cut => (
          <article key={cut.name} className="rounded-lg border border-[#E5E2DB] bg-[#FAF8F4] overflow-hidden">
            <img src={'/images/available/' + cut.name.toLowerCase().replaceAll(' ', '-') + '.webp'} alt={cut.name} width={400} height={300} loading="lazy" className={cut.pexels || cut.title ? "w-full aspect-[4/3] object-cover" : "w-full aspect-[4/3] object-contain bg-black"} />
            <div className="p-4"><h3 className="font-semibold">{cut.name}</h3><p className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-green-800"><span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-green-700" />Available</p></div>
          </article>
        ))}
      </div>
      <details className="mt-7 text-sm text-[#52525B]"><summary className="cursor-pointer font-semibold">Photo credits</summary>
        <p className="my-3">Reference photographs have been resized or cropped for display.</p>
        <ul>{catalog.photos.map(cut => {
          const source = cut.pexels ? 'https://www.pexels.com/photo/' + cut.pexels + '/' : cut.title ? 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(cut.title.replaceAll(' ', '_')) : catalog.guide + '#page=' + cut.page;
          const license = cut.pexels ? 'Pexels License' : cut.license === 'zero' ? 'CC0' : 'CC ' + (cut.license || '').toUpperCase().replace('/', ' ');
          const licenseUrl = cut.pexels ? 'https://www.pexels.com/license/' : cut.license === 'zero' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/' + cut.license + '/';
          return <li key={cut.name}><a href={source} className="underline">{cut.name}</a> · {cut.author || 'USDA Agricultural Marketing Service'} · {cut.title || cut.pexels ? <a href={licenseUrl} className="underline">{license}</a> : 'Public domain (U.S.)'}</li>;
        })}</ul>
      </details>
    </section>
  </>;
}
