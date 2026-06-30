-- ============================================================
-- Events get location + image; new admin-posted content tables.
-- Run order: 5
-- ============================================================
alter table public.events add column if not exists location text;
alter table public.events add column if not exists image_url text;

create table if not exists public.indicators (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, link text, image_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, link text, image_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text, link text, image_url text,
  created_at timestamptz not null default now()
);

alter table public.indicators enable row level security;
alter table public.templates  enable row level security;
alter table public.news       enable row level security;

create policy "indicators_read" on public.indicators for select using (true);
create policy "indicators_admin_write" on public.indicators for all
  using (public.is_admin()) with check (public.is_admin());
create policy "templates_read" on public.templates for select using (true);
create policy "templates_admin_write" on public.templates for all
  using (public.is_admin()) with check (public.is_admin());
create policy "news_read" on public.news for select using (true);
create policy "news_admin_write" on public.news for all
  using (public.is_admin()) with check (public.is_admin());
