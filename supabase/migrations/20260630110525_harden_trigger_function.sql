-- ============================================================
-- JFX Trading Platform — security hardening
-- Run order: 4 of 4
-- The signup trigger function should never be callable directly via the
-- REST API; it only ever runs as an AFTER INSERT trigger on auth.users.
-- ============================================================

revoke execute on function public.handle_new_user() from anon, authenticated, public;
