import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#D4381E]">404</p>
      <h1 className="font-display text-3xl font-bold text-[#0A0A0A]">Page not found</h1>
      <p className="mt-3 text-[#52525B]">The page you’re looking for may have moved.</p>
      <Link href="/" className="mt-7 inline-block rounded-full bg-[#D4381E] px-6 py-3 text-sm font-semibold text-white">
        Return to the store
      </Link>
    </section>
  );
}
