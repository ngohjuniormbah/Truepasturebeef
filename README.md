# TruePastureBeefs

An ecommerce storefront built with Next.js App Router, TypeScript, Tailwind CSS 4, and Node.js route handlers. It is structured for Vercel deployment and later Supabase configuration.

## Run locally

Use Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The catalog and cart work from the included seed data. Order and contact submissions are saved only after Supabase is configured; until then, the API returns a clear setup message and the contact page provides an email fallback.

## Deploy to Vercel

Import this GitHub repository in Vercel and keep the detected Next.js defaults. Set `NEXT_PUBLIC_SITE_URL` to the production domain. Build with `npm run build`.

## Connect Supabase after deployment

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. In Vercel project settings, add the three Supabase values `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. The URL and anon key are public; the service-role key stays server-only.

The service-role key is used only by server route handlers. Orders are validated on the server and their prices are recalculated from the catalog; the browser cannot write directly to the database. Tables have Row Level Security enabled: the anon key can read catalog products and published reviews, while customer and admin data remains server-only. Requests are rate limited through a database function.

The admin catalog request seeds the products table from `src/data/seedProducts.ts` when needed. Public catalog and review routes are read-only; if the database has no records, the storefront uses the bundled seed data. The site does not charge a payment method online. The customer selects a preferred payment method, then the team confirms the order and payment with them.

## SEO and Supabase egress

The storefront has page metadata, canonical URLs, `robots.txt`, a sitemap that includes catalog products, and server-rendered product pages with Product structured data. The public catalog and review responses use a 5-minute shared cache with a brief stale-while-revalidate window, and product image variants are cached for 30 days. Product and review changes should reach visitors within a few minutes.

Caching lowers Supabase egress, but no application can guarantee zero egress: database reads, uncached image requests, order submissions, and admin activity still transfer data. Supabase Free currently includes 5 GB uncached and 5 GB cached egress per organization per month; check the Supabase usage dashboard to monitor actual usage. Product image uploads use long-lived cache headers and the storefront serves optimized Next.js image variants.

## Admin dashboard

Add two server-only Vercel environment variables: `ADMIN_USERNAME` and `ADMIN_PASSWORD`. The password can be any non-empty length. Open `/admin` and sign in with those credentials. The server rate-limits login attempts and keeps the signed session in an HTTP-only cookie. Admin APIs verify that session before accessing customer or catalog data. Product image uploads accept JPEG, PNG, or WebP files up to 5 MB and are stored in the `product-images` bucket created by the schema.
