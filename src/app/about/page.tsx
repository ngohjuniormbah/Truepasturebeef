import type { Metadata } from 'next';
import { AboutPage } from '../../storefront/AboutPage';

export const metadata: Metadata = {
  title: 'Our Ranches & Pasture Standards',
  description:
    'Learn about TruePastureBeefs partner ranches, grass-finished American cattle, pasture-raised chicken, and cold-chain shipping standards.',
  alternates: { canonical: '/about' },
};

export default function Page() {
  return <AboutPage />;
}
