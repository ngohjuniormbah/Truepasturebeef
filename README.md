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
3. In Vercel project settings, add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as sensitive server environment variables, plus `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for admin sign-in, then redeploy.

The secret key is used only by server route handlers. Orders are validated on the server and their prices are recalculated from the catalog; the browser cannot write directly to the database. Tables have Row Level Security enabled and no public access policies. Requests are rate limited through a database function.

The first catalog and review request seeds the Supabase tables from `src/data/seedProducts.ts` and `src/data/seedReviews.ts`. The storefront then reads the managed catalog and published reviews from Supabase. The site does not charge a payment method online. The customer selects a preferred payment method, then the team confirms the order and payment with them.

## Admin dashboard

After adding the Supabase environment variables above, create an administrator in Supabase Authentication (email/password; keep public sign-ups disabled). Then copy that user's UUID into `public.admin_users` from the SQL Editor:

```sql
insert into public.admin_users (user_id)
values ('YOUR_AUTH_USER_UUID');
```

Open `/admin` and sign in. Product, order, and review APIs verify the Supabase user token and admin allowlist server-side; the secret key never reaches the browser. Product image uploads accept JPEG, PNG, or WebP files up to 5 MB and are stored in the `product-images` bucket created by the schema.
