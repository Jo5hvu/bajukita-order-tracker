create table if not exists public.designers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists designers_set_updated_at on public.designers;
create trigger designers_set_updated_at
before update on public.designers
for each row execute function public.set_updated_at();

alter table public.designers enable row level security;

drop policy if exists "anon can read designers" on public.designers;
create policy "anon can read designers"
on public.designers for select
to anon
using (true);

drop policy if exists "anon can insert designers" on public.designers;
create policy "anon can insert designers"
on public.designers for insert
to anon
with check (true);

drop policy if exists "anon can update designers" on public.designers;
create policy "anon can update designers"
on public.designers for update
to anon
using (true)
with check (true);

insert into public.designers (name, sort_order, is_active)
values
  ('Aimi', 1, true),
  ('Nadiah', 2, true),
  ('Rina', 3, true),
  ('Idah', 4, true),
  ('Aina', 5, true)
on conflict (name) do update set
  sort_order = excluded.sort_order,
  updated_at = now();
