-- farm-connect database schema
-- Run this once in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query) on a fresh project.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null check (role in ('farmer', 'buyer')),
  created_at timestamptz not null default now()
);

create table if not exists producers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references profiles(id) on delete cascade,
  farm_name text not null,
  bio text,
  address text not null,
  town text not null default '',
  lat double precision not null,
  lng double precision not null,
  photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  producer_id uuid not null references producers(id) on delete cascade,
  name text not null,
  description text,
  category text not null check (
    category in ('fruit', 'vegetables', 'drinks')
  ),
  price_cents integer not null check (price_cents >= 0),
  unit text not null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  photo_url text,
  is_seasonal boolean not null default false,
  is_local_specialty boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending' check (
    status in ('pending', 'paid', 'fulfilled', 'cancelled')
  ),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  total_cents integer not null check (total_cents >= 0),
  created_at timestamptz not null default now()
);

create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  producer_id uuid not null references producers(id) on delete cascade,
  change integer not null,
  reason text not null check (
    reason in ('manual_adjustment', 'sale', 'restock', 'cancellation_restock')
  ),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  producer_id uuid not null references producers(id),
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  fulfillment_notes text,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_producer_id on products(producer_id);
create index if not exists idx_products_category on products(category);
create index if not exists idx_order_items_order_id on order_items(order_id);
create index if not exists idx_order_items_producer_id on order_items(producer_id);
create index if not exists idx_orders_buyer_id on orders(buyer_id);
create index if not exists idx_stock_movements_product_id on stock_movements(product_id);
create index if not exists idx_stock_movements_producer_id on stock_movements(producer_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger for products
-- ---------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile row the instant an auth user is created. This is the
-- source of truth for profile creation — the client never inserts into
-- profiles itself, so signup works the same whether or not email
-- confirmation is enabled.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'role', 'buyer')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Stock mutation functions, called by the dashboard / checkout webhook /
-- cancellation route. Each logs to stock_movements for a full audit trail.
-- ---------------------------------------------------------------------------

create or replace function decrement_stock(p_product_id uuid, p_qty int)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_producer_id uuid;
begin
  select producer_id into v_producer_id from products where id = p_product_id;

  update products
  set stock_quantity = stock_quantity - p_qty
  where id = p_product_id and stock_quantity >= p_qty;

  if found then
    insert into stock_movements (product_id, producer_id, change, reason)
    values (p_product_id, v_producer_id, -p_qty, 'sale');
  end if;
end;
$$;

create or replace function increment_stock(
  p_product_id uuid,
  p_qty int,
  p_reason text default 'restock'
)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_producer_id uuid;
begin
  select producer_id into v_producer_id from products where id = p_product_id;

  update products
  set stock_quantity = stock_quantity + p_qty
  where id = p_product_id;

  insert into stock_movements (product_id, producer_id, change, reason)
  values (p_product_id, v_producer_id, p_qty, p_reason);
end;
$$;

create or replace function adjust_stock(
  p_product_id uuid,
  p_delta int,
  p_reason text default 'manual_adjustment'
)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_producer_id uuid;
begin
  select producer_id into v_producer_id from products where id = p_product_id;

  update products
  set stock_quantity = greatest(0, stock_quantity + p_delta)
  where id = p_product_id;

  insert into stock_movements (product_id, producer_id, change, reason)
  values (p_product_id, v_producer_id, p_delta, p_reason);
end;
$$;

grant execute on function decrement_stock(uuid, int) to authenticated, service_role;
grant execute on function increment_stock(uuid, int, text) to authenticated, service_role;
grant execute on function adjust_stock(uuid, int, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
alter table producers enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table stock_movements enable row level security;

-- profiles: users manage their own row only
create policy "profiles_select_own" on profiles
  for select using (id = auth.uid());
create policy "profiles_insert_own" on profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- producers: publicly readable (marketplace + map), writable by the owning farmer
create policy "producers_select_all" on producers
  for select using (true);
create policy "producers_insert_own" on producers
  for insert with check (profile_id = auth.uid());
create policy "producers_update_own" on producers
  for update using (profile_id = auth.uid());
create policy "producers_delete_own" on producers
  for delete using (profile_id = auth.uid());

-- products: publicly readable, writable only by the owning farmer
create policy "products_select_all" on products
  for select using (true);
create policy "products_insert_own" on products
  for insert with check (
    producer_id in (select id from producers where profile_id = auth.uid())
  );
create policy "products_update_own" on products
  for update using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );
create policy "products_delete_own" on products
  for delete using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );

-- orders: buyers see only their own orders; no client insert/update —
-- orders are written only by the Stripe webhook using the service-role key.
create policy "orders_select_own" on orders
  for select using (buyer_id = auth.uid());

-- lets a farmer's dashboard show status/date for orders containing their
-- own products, without exposing the rest of the order (order_items has
-- its own producer-scoped policy below).
create policy "orders_select_producer" on orders
  for select using (
    id in (
      select order_id from order_items
      where producer_id in (select id from producers where profile_id = auth.uid())
    )
  );

-- order_items: buyers see items on their own orders; farmers see items
-- tied to their own producer_id (so they can see incoming orders without
-- being able to read the rest of the buyer's order).
create policy "order_items_select_buyer" on order_items
  for select using (
    order_id in (select id from orders where buyer_id = auth.uid())
  );
create policy "order_items_select_producer" on order_items
  for select using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );

-- lets a farmer mark their own order items as fulfilled (pickup collected /
-- delivery sent) from their dashboard.
create policy "order_items_update_producer" on order_items
  for update using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );

-- stock_movements: producer can see their own audit trail; rows are only
-- ever written by the security-definer functions above, so no insert policy.
create policy "stock_movements_select_own" on stock_movements
  for select using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table products;
alter publication supabase_realtime add table order_items;

-- ---------------------------------------------------------------------------
-- Storage bucket for farmer-uploaded product photos
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

create policy "product_photos_public_read" on storage.objects
  for select using (bucket_id = 'product-photos');

create policy "product_photos_owner_write" on storage.objects
  for insert with check (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );

create policy "product_photos_owner_update" on storage.objects
  for update using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );

create policy "product_photos_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );
