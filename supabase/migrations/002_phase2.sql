-- farm-connect phase 2 migration
-- Run this once in the Supabase SQL Editor against a project that already has
-- supabase/schema.sql applied. Safe to re-run (idempotent).

-- ---------------------------------------------------------------------------
-- 1. Auto-create a profile row the instant an auth user is created.
--    Fixes: signup could leave a user with no profiles row if the client-side
--    insert never ran (e.g. email confirmation delaying the session).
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
-- 1b. Split producers.address into street address + town, so the farmer
--     profile edit form can be pre-filled without re-parsing a combined
--     string. Existing rows keep their full address in `address`; `town`
--     defaults to empty and can be re-saved from the new profile page.
-- ---------------------------------------------------------------------------

alter table producers add column if not exists town text not null default '';

-- ---------------------------------------------------------------------------
-- 2. Inventory audit log
-- ---------------------------------------------------------------------------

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

create index if not exists idx_stock_movements_product_id on stock_movements(product_id);
create index if not exists idx_stock_movements_producer_id on stock_movements(producer_id);

alter table stock_movements enable row level security;

drop policy if exists "stock_movements_select_own" on stock_movements;
create policy "stock_movements_select_own" on stock_movements
  for select using (
    producer_id in (select id from producers where profile_id = auth.uid())
  );

-- No insert policy: rows are only ever written by the security-definer
-- functions below, which bypass RLS internally.

-- ---------------------------------------------------------------------------
-- 3. Stock mutation functions — each one logs to stock_movements.
--    All security definer so they can be called by an authenticated farmer
--    (dashboard) or the service role (webhook/cancel route) alike.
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
-- 4. Storage bucket for farmer-uploaded product photos
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

drop policy if exists "product_photos_public_read" on storage.objects;
create policy "product_photos_public_read" on storage.objects
  for select using (bucket_id = 'product-photos');

drop policy if exists "product_photos_owner_write" on storage.objects;
create policy "product_photos_owner_write" on storage.objects
  for insert with check (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );

drop policy if exists "product_photos_owner_update" on storage.objects;
create policy "product_photos_owner_update" on storage.objects
  for update using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );

drop policy if exists "product_photos_owner_delete" on storage.objects;
create policy "product_photos_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] in (
      select id::text from producers where profile_id = auth.uid()
    )
  );
