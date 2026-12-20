import Image from 'next/image';
import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0A0A0A] text-white">
      <div className="max-w-[1200px] mx-auto px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="max-w-sm">
          <Link
            href="/"
            aria-label="TruePastureBeefs home"
            className="mb-2 inline-flex items-center"
          >
            <Image
              src="/truepasturebeefs-logo-light.svg"
              alt="TruePastureBeefs"
              width={560}
              height={120}
              className="h-auto w-[220px]"
            />
          </Link>
          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            100% grass-fed American beef, dry-aged steaks, and pasture-raised chicken shipped cold across the USA.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8 text-sm">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            <Link href="/" className="text-white hover:text-[#D4381E] transition-colors">
              Home
            </Link>
            <Link href="/shop" className="text-white hover:text-[#D4381E] transition-colors">
              Shop
            </Link>
            <Link href="/about" className="text-white hover:text-[#D4381E] transition-colors">
              About Us
            </Link>
            <Link href="/contact" className="text-white hover:text-[#D4381E] transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex flex-col items-start gap-1 text-sm text-[#A1A1AA]">
            <span>orders@truepasturebeefs.com</span>
            <a className="no-underline hover:text-white" href="tel:+17347361720">
              +1 (734) 736-1720
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#262626]">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#A1A1AA]">
          <p>&copy; {currentYear} TruePastureBeefs LLC. All rights reserved.</p>
          <a href="/images/butcher/photo-credits.html" className="hover:text-white">Photo credits</a>
          <p>USDA-Inspected Beef, Steaks &amp; Chicken</p>
        </div>
      </div>
    </footer>
  );
}
