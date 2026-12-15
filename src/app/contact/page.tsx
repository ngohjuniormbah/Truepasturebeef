import type { Metadata } from 'next';
import { ContactPage } from '../../storefront/ContactPage';

export const metadata: Metadata = {
  title: 'Contact & Wholesale Inquiries',
  description:
    'Contact the TruePastureBeefs fulfillment team about an order, wholesale beef, custom boxes, or cold-chain delivery.',
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return <ContactPage />;
}
