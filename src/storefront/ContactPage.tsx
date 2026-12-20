import { ContactForm } from '../components/ContactForm';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  return (
    <>
      <SeoHead
        title="Contact & Wholesale Inquiries | TruePastureBeefs"
        description="Reach TruePastureBeefs customer support for cold-chain delivery assistance, custom freezer boxes, or wholesale grass-fed beef, steaks, and chicken pricing."
        path="/contact"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact TruePastureBeefs',
          description: 'Customer support, order assistance, and U.S. wholesale inquiries.',
        }}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] mb-3 leading-tight">
                Contact Our Ranch Fulfillment Desk
              </h1>
              <p className="text-base text-[#52525B] leading-relaxed">
                Have a question about dry-aged steaks, pasture-raised chicken packs, or restaurant wholesale pricing? Message our Nebraska dispatch team directly.
              </p>
            </div>

            <div className="border-t border-[#E5E5E5] pt-6 space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1">
                  Customer &amp; Wholesale Support
                </p>
                <p className="font-medium text-[#0A0A0A]">orders@truepasturebeefs.com</p>
                <a className="font-medium text-[#0A0A0A] no-underline hover:text-[#D4381E]" href="tel:+17347361720">
                  +1 (734) 736-1720
                </a>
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
    </>
  );
}
