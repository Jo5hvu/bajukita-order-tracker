create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  order_date date,
  customer_name text,
  customer_phone text not null,
  product_type text not null default 'BAJU',
  designer_name text,
  material text,
  size text,
  shape text,
  quantity integer default 0,
  order_items jsonb not null default '[]'::jsonb,
  folder_name text,
  payment_status text,
  order_status text default 'Waiting Customer to Respond',
  courier text,
  tracking_no text,
  due_date date,
  posted_date date,
  notes text,
  price_per_package numeric(10, 2),
  total_amount numeric(10, 2),
  deposit_paid numeric(10, 2),
  balance_amount numeric(10, 2),
  deposit_status text,
  design_status text,
  assigned_date date,
  design_deadline date,
  draft_sent_date date,
  approval_date date,
  full_payment_status text,
  print_status text,
  delivery_method text,
  tracking_pickup_note text,
  completion_date date,
  design_file_link text,
  remarks text,
  has_customer_design boolean default false,
  is_urgent boolean default false,
  cutting_type text default 'Print baju',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders
add column if not exists order_items jsonb not null default '[]'::jsonb;

create table if not exists public.stock_materials (
  id uuid primary key default gen_random_uuid(),
  material_name text not null unique,
  supplier_name text,
  stock_location text,
  current_stock integer not null default 0,
  current_needed_sheets integer not null default 0,
  minimum_order_qty integer not null default 1,
  reorder_level integer not null default 10,
  extra_defect_buffer integer not null default 0,
  sheet_price numeric(10, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sales_items (
  id uuid primary key default gen_random_uuid(),
  item_name text not null unique,
  base_price numeric(10, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_order_status_idx on public.orders(order_status);
create index if not exists orders_designer_name_idx on public.orders(designer_name);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists stock_materials_set_updated_at on public.stock_materials;
create trigger stock_materials_set_updated_at
before update on public.stock_materials
for each row execute function public.set_updated_at();

drop trigger if exists sales_items_set_updated_at on public.sales_items;
create trigger sales_items_set_updated_at
before update on public.sales_items
for each row execute function public.set_updated_at();

alter table public.orders enable row level security;
alter table public.stock_materials enable row level security;
alter table public.sales_items enable row level security;

drop policy if exists "anon can read orders" on public.orders;
create policy "anon can read orders"
on public.orders for select
to anon
using (true);

drop policy if exists "anon can insert orders" on public.orders;
create policy "anon can insert orders"
on public.orders for insert
to anon
with check (true);

drop policy if exists "anon can update orders" on public.orders;
create policy "anon can update orders"
on public.orders for update
to anon
using (true)
with check (true);

drop policy if exists "anon can delete orders" on public.orders;
create policy "anon can delete orders"
on public.orders for delete
to anon
using (true);

drop policy if exists "anon can read stock materials" on public.stock_materials;
create policy "anon can read stock materials"
on public.stock_materials for select
to anon
using (true);

drop policy if exists "anon can insert stock materials" on public.stock_materials;
create policy "anon can insert stock materials"
on public.stock_materials for insert
to anon
with check (true);

drop policy if exists "anon can update stock materials" on public.stock_materials;
create policy "anon can update stock materials"
on public.stock_materials for update
to anon
using (true)
with check (true);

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

insert into public.stock_materials (
  material_name,
  current_stock,
  current_needed_sheets,
  minimum_order_qty,
  reorder_level,
  extra_defect_buffer,
  sheet_price
)
values
  ('Lengan Pendek microfiber', 0, 0, 1, 10, 0, 14.90),
  ('Lengan Pendek cotton', 0, 0, 1, 10, 0, 15.90),
  ('Lengan Panjang', 0, 0, 1, 10, 0, 18.90),
  ('Muslimah', 0, 0, 1, 10, 0, 24.90),
  ('Berkolar', 0, 0, 1, 10, 0, 22.90)
on conflict (material_name) do update set
  sheet_price = excluded.sheet_price,
  updated_at = now();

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
