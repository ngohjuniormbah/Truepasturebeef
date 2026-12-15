import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { CartDrawer } from '../components/CartDrawer';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Providers } from './providers';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://truepasturebeefs.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'TruePastureBeefs | Grass-Fed Beef, Dry-Aged Steaks & Pasture Chicken',
    template: '%s | TruePastureBeefs',
  },
  description:
    'Shop 100% grass-fed American beef, dry-aged steaks, and pasture-raised chicken. Carefully packed and shipped cold across the contiguous United States.',
  applicationName: 'TruePastureBeefs',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'TruePastureBeefs',
    title: 'TruePastureBeefs | Grass-Fed Beef & Pasture Chicken',
    description:
      'Grass-fed American beef, dry-aged steaks, and pasture-raised chicken shipped cold across the USA.',
    url: siteUrl,
    images: [{ url: '/images/hero_dark_steak_bg_1796392054905.webp', width: 1600, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TruePastureBeefs | Grass-Fed Beef & Pasture Chicken',
    description: 'Grass-fed American beef, dry-aged steaks, and pasture-raised chicken.',
    images: ['/images/hero_dark_steak_bg_1796392054905.webp'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-US">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:text-black"
        >
          Skip to content
        </a>
        <Providers>
          <Navbar />
          <main id="main-content">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
