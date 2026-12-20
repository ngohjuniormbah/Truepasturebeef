'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E5E5]">
      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 min-h-16 lg:grid lg:grid-cols-[1fr_auto_1fr] flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-1 py-2">
        {/* Brand mark and wordmark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          aria-label="TruePastureBeefs home"
          className="inline-flex shrink-0 items-center lg:justify-self-start"
        >
          <Image
            src="/truepasturebeefs-logo.svg"
            alt="TruePastureBeefs"
            width={560}
            height={120}
            priority
            className="h-auto w-[132px] sm:w-[170px] lg:w-[185px]"
          />
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                href={link.to}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  active
                    ? 'text-[#0A0A0A] border-[#D4381E]'
                    : 'text-[#52525B] border-transparent hover:text-[#0A0A0A]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <a
            href="tel:+17347361720"
            className="whitespace-nowrap py-2 text-xs sm:text-sm font-semibold text-[#0A0A0A] no-underline hover:text-[#D4381E]"
          >
            +1 (734) 736-1720
          </a>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={`px-5 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 tabular-nums ${
              cartCount > 0
                ? 'bg-[#D4381E] text-white hover:bg-[#B82E17]'
                : 'bg-[#0A0A0A] text-white hover:bg-[#262626]'
            }`}
          >
            {cartCount > 0 ? `Bag (${cartCount})` : 'Bag'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden px-4 py-2 text-xs font-semibold bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full whitespace-nowrap shrink-0"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E5E5E5] bg-white px-6 py-4 flex flex-col gap-3 text-center"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                href={link.to}
                onClick={() => setMobileOpen(false)}
                className={`py-2 text-sm font-medium ${
                  active ? 'text-[#D4381E] font-semibold' : 'text-[#0A0A0A]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
