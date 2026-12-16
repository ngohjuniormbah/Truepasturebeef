create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null check (state ~ '^[A-Z]{2}$'),
  zip_code text not null,
  delivery_notes text not null default '',
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null check (shipping_cents >= 0),
  total_cents integer not null check (total_cents = subtotal_cents + shipping_cents),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null check (payment_method in ('CashApp', 'Apple Pay', 'Zelle', 'Chime')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  topic text not null check (topic in ('Order Support', 'Wholesale & Restaurants', 'Ranch Sourcing', 'Custom Butcher Box')),
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  category text not null check (category in ('Steaks', 'Ground & Burgers', 'Roasts & Brisket', 'Pasture Boxes', 'Pasture Chicken')),
  cut_type text not null,
  weight_oz numeric(8, 2) not null check (weight_oz > 0),
  weight_label text not null,
  price_cents integer not null check (price_cents >= 0),
  stock integer not null default 0 check (stock >= 0),
  aging_days integer not null default 0 check (aging_days >= 0),
  ranch_origin text not null,
  short_description text not null,
  description text not null,
  cooking_guide text not null,
  image_url text not null,
  featured boolean not null default false,
  in_stock boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_featured_idx on public.products (featured) where featured = true;

create table if not exists public.reviews (
  id text primary key,
  author text not null,
  rating smallint not null check (rating between 1 and 5),
  quote text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_status_idx on public.reviews (status, created_at desc);

create table if not exists public.store_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.store_settings enable row level security;
revoke all on table public.orders, public.inquiries, public.products, public.reviews, public.store_settings from public, anon, authenticated;
grant insert, select, update, delete on table public.orders, public.inquiries, public.products, public.reviews, public.store_settings to service_role;
grant select on table public.products, public.reviews to anon;

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon using (true);
drop policy if exists published_reviews_public_read on public.reviews;
create policy published_reviews_public_read on public.reviews for select to anon using (status = 'published');

-- Public product photos are readable by visitors; uploads only happen through
-- authenticated server routes that first validate the signed admin session.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.api_rate_limits (
  rate_key text primary key,
  window_start timestamptz not null,
  request_count integer not null check (request_count > 0)
);

create index if not exists api_rate_limits_window_idx on private.api_rate_limits (window_start);
alter table private.api_rate_limits enable row level security;
revoke all on table private.api_rate_limits from public, anon, authenticated;
grant all on table private.api_rate_limits to service_role;
grant usage on schema private to service_role;

create or replace function public.consume_api_rate_limit(
  p_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request_count integer;
begin
  if length(p_key) < 32 or length(p_key) > 128
     or p_max_requests < 1 or p_max_requests > 100
     or p_window_seconds < 1 or p_window_seconds > 3600 then
    raise exception 'Invalid rate limit arguments';
  end if;

  insert into private.api_rate_limits as current_limit (rate_key, window_start, request_count)
  values (p_key, now(), 1)
  on conflict (rate_key) do update
    set request_count = case
          when current_limit.window_start <= now() - make_interval(secs => p_window_seconds) then 1
          else current_limit.request_count + 1
        end,
        window_start = case
          when current_limit.window_start <= now() - make_interval(secs => p_window_seconds) then now()
          else current_limit.window_start
        end
  returning request_count into v_request_count;

  if random() < 0.01 then
    delete from private.api_rate_limits
    where window_start < now() - interval '1 day';
  end if;

  return v_request_count <= p_max_requests;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, integer, integer) to service_role;
