-- ============================================================
-- Videos are now sourced live from the YouTube channel feed, so saved
-- videos are keyed by YouTube id + display metadata (no FK to a videos row).
-- Run order: 7
-- ============================================================
drop table if exists public.saved_videos;

create table public.saved_videos (
  user_id uuid not null references auth.users(id) on delete cascade,
  youtube_id text not null,
  title text, thumbnail text, url text,
  created_at timestamptz not null default now(),
  primary key (user_id, youtube_id)
);
alter table public.saved_videos enable row level security;
create policy "saved_videos_all_own" on public.saved_videos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
