alter table public.orders
add column if not exists order_items jsonb not null default '[]'::jsonb;

notify pgrst, 'reload schema';
