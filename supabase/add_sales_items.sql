create table if not exists public.sales_items (
  id uuid primary key default gen_random_uuid(),
  item_name text not null unique,
  base_price numeric(10, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists sales_items_set_updated_at on public.sales_items;
create trigger sales_items_set_updated_at
before update on public.sales_items
for each row execute function public.set_updated_at();

alter table public.sales_items enable row level security;

drop policy if exists "anon can read sales items" on public.sales_items;
create policy "anon can read sales items"
on public.sales_items for select
to anon
using (true);

drop policy if exists "anon can insert sales items" on public.sales_items;
create policy "anon can insert sales items"
on public.sales_items for insert
to anon
with check (true);

drop policy if exists "anon can update sales items" on public.sales_items;
create policy "anon can update sales items"
on public.sales_items for update
to anon
using (true)
with check (true);

insert into public.sales_items (item_name, base_price, is_active)
values
  ('Lengan Pendek microfiber', 14.90, true),
  ('Lengan Pendek cotton', 15.90, true),
  ('Lengan Panjang', 18.90, true),
  ('Muslimah', 24.90, true),
  ('Berkolar', 22.90, true)
on conflict (item_name) do update set
  base_price = excluded.base_price,
  updated_at = now();
