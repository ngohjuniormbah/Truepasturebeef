import type { Metadata } from 'next';
import { ShopPage } from '../../storefront/ShopPage';

export const metadata: Metadata = {
  title: 'Shop Grass-Fed Beef, Steaks & Chicken',
  description:
    'Browse 100% grass-fed ribeye, filet mignon, New York strip, ground beef, pasture boxes, and pasture-raised chicken.',
  alternates: { canonical: '/shop' },
};

export default function Page() {
  return <ShopPage />;
}
