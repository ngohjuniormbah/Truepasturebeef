import type { Metadata } from 'next';
import { HomePage } from '../storefront/HomePage';

export const metadata: Metadata = {
  title: 'Grass-Fed Beef, Dry-Aged Steaks & Pasture Chicken',
  description:
    'Shop 100% grass-fed American beef, 28-day dry-aged steaks, and pasture-raised chicken. Carefully packed and shipped cold across the contiguous USA.',
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomePage />;
}
