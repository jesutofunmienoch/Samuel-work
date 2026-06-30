-- ============================================================
-- JFX Trading Platform — schema (tables, trigger, helper fn)
-- Run order: 1 of 4
-- ============================================================

-- PROFILES (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'user' check (role in ('user','admin')),
  is_premium boolean not null default false,
  courses_progress int not null default 0,
  win_rate int not null default 0,
  created_at timestamptz not null default now()
);

-- VIDEOS
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  duration text,
  quality text,
  tier text not null default 'FREE' check (tier in ('FREE','PREMIUM')),
  views text,
  youtube_url text,
  created_at timestamptz not null default now()
);

-- RESOURCES
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'PDF',
  tier text not null default 'FREE' check (tier in ('FREE','PREMIUM')),
  link text,
  description text,
  created_at timestamptz not null default now()
);

-- EVENTS
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date text,
  mode text,
  description text,
  presenters text,
  link text,
  is_past boolean not null default false,
  created_at timestamptz not null default now()
);

-- BLOGS
create table public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  published_at text,
  created_at timestamptz not null default now()
);

-- TESTIMONIALS
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  name text not null,
  role text,
  created_at timestamptz not null default now()
);

-- FAQS
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text,
  created_at timestamptz not null default now()
);

-- SAVED VIDEOS (per user)
create table public.saved_videos (
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- SAVED RESOURCES (per user)
create table public.saved_resources (
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);

-- ============================================================
-- profile auto-creation trigger
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;
