-- ============================================================
-- Contact form inbox + live user/admin support chat (Realtime).
-- Run order: 6
-- ============================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, message text not null,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
-- Anyone (incl. anon) can submit; only admins can read/delete.
create policy "contact_insert_anyone" on public.contact_messages
  for insert with check (true);
create policy "contact_admin_read" on public.contact_messages
  for select using (public.is_admin());
create policy "contact_admin_delete" on public.contact_messages
  for delete using (public.is_admin());

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sender text not null check (sender in ('user','admin')),
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.chat_messages enable row level security;
create policy "chat_select_own_or_admin" on public.chat_messages
  for select using (auth.uid() = user_id or public.is_admin());
create policy "chat_insert_user" on public.chat_messages
  for insert with check (auth.uid() = user_id and sender = 'user');
create policy "chat_insert_admin" on public.chat_messages
  for insert with check (public.is_admin() and sender = 'admin');

-- Realtime so admin replies appear instantly in the user's dashboard.
alter publication supabase_realtime add table public.chat_messages;
