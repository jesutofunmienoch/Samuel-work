-- ============================================================
-- JFX Trading Platform — Row Level Security policies
-- Run order: 2 of 4
-- ============================================================

-- Enable RLS on all tables
alter table public.profiles        enable row level security;
alter table public.videos          enable row level security;
alter table public.resources       enable row level security;
alter table public.events          enable row level security;
alter table public.blogs           enable row level security;
alter table public.testimonials    enable row level security;
alter table public.faqs            enable row level security;
alter table public.saved_videos    enable row level security;
alter table public.saved_resources enable row level security;

-- PROFILES: a user can read/update their own profile; admins can read all
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- PUBLIC CONTENT: anyone (incl. anon) can read; only admins can write
-- videos
create policy "videos_read" on public.videos for select using (true);
create policy "videos_admin_write" on public.videos for all
  using (public.is_admin()) with check (public.is_admin());
-- resources
create policy "resources_read" on public.resources for select using (true);
create policy "resources_admin_write" on public.resources for all
  using (public.is_admin()) with check (public.is_admin());
-- events
create policy "events_read" on public.events for select using (true);
create policy "events_admin_write" on public.events for all
  using (public.is_admin()) with check (public.is_admin());
-- blogs
create policy "blogs_read" on public.blogs for select using (true);
create policy "blogs_admin_write" on public.blogs for all
  using (public.is_admin()) with check (public.is_admin());
-- testimonials
create policy "testimonials_read" on public.testimonials for select using (true);
create policy "testimonials_admin_write" on public.testimonials for all
  using (public.is_admin()) with check (public.is_admin());
-- faqs
create policy "faqs_read" on public.faqs for select using (true);
create policy "faqs_admin_write" on public.faqs for all
  using (public.is_admin()) with check (public.is_admin());

-- SAVED ITEMS: each user manages only their own rows
create policy "saved_videos_all_own" on public.saved_videos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved_resources_all_own" on public.saved_resources
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
