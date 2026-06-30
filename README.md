# JFX — Trading Education Platform

A full-stack trading-education web app: marketing site, content hub, authenticated
user dashboard, and an admin CMS — built with **Next.js (App Router)** and
**Supabase** (Postgres + Auth + Row Level Security), with **live market data**
pulled from free public APIs.

This document is written for the **next developer**. It explains the architecture,
every file, the database, the auth flow, how to run and extend the project, and
the gotchas we already hit so you don't have to.

---

## Table of contents

1. [Quick start](#1-quick-start)
2. [Tech stack](#2-tech-stack)
3. [Project structure](#3-project-structure)
4. [Environment variables](#4-environment-variables)
5. [How auth works](#5-how-auth-works)
6. [The database (Supabase)](#6-the-database-supabase)
7. [Pages explained](#7-pages-explained)
8. [Components explained](#8-components-explained)
9. [Live market data](#9-live-market-data)
10. [Admin area & content management](#10-admin-area--content-management)
11. [Common tasks (how to…)](#11-common-tasks-how-to)
12. [Gotchas & troubleshooting](#12-gotchas--troubleshooting)
13. [Deployment](#13-deployment)
14. [Roadmap / not-yet-built](#14-roadmap--not-yet-built)

---

## 1. Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build  (see Gotchas: don't run while `dev` is running)
npm run start        # serve the production build (run `build` first)
npm run lint         # next lint
```

**Seeded admin login** (works out of the box, email already confirmed):

- Email: `jfxtest1@gmail.com`
- Password: `test123456`

This account has `role = 'admin'` and `is_premium = true`, so it can reach
`/dashboard` and `/admin` and open premium content.

---

## 2. Tech stack

| Concern            | Choice                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| Framework          | Next.js 14 (App Router), **JavaScript** (not TypeScript)               |
| UI                 | Plain React + a single global stylesheet (`app/globals.css`). No CSS framework. |
| Auth + DB          | Supabase (Postgres 17, GoTrue auth, PostgREST, RLS)                    |
| Supabase client    | `@supabase/ssr` (cookie-based sessions shared between server & browser) |
| Market data        | CoinGecko (crypto), Frankfurter/ECB (FX), Yahoo Finance (gold/stocks). All keyless. |
| Fonts              | Google Fonts (Sora / Inter / JetBrains Mono) via `<link>` in the layout |

There is **no separate backend service**. The "backend" is Supabase plus a few
Next.js Server Components / Route Handlers. The original static prototype is kept
in [`/legacy`](./legacy) for reference.

---

## 3. Project structure

```
devworld/
├─ app/                          # Next.js App Router
│  ├─ layout.js                  # root layout: fonts + <ToastProvider>
│  ├─ globals.css                # ALL styling (design tokens + every component)
│  ├─ icon.svg                   # favicon (gold dot on dark square)
│  ├─ page.js                    # "/"          landing / marketing page
│  ├─ home/page.js               # "/home"      content hub (videos, resources, market, events, blogs, FAQ)
│  ├─ auth/page.js               # "/auth"      sign in / register shell
│  ├─ dashboard/page.js          # "/dashboard" authenticated user dashboard (protected)
│  ├─ admin/page.js              # "/admin"     admin CMS (admin-only)
│  └─ api/market/route.js        # "/api/market" JSON route → live ticker + snapshot
│
├─ components/                   # React components ("use client" unless noted)
│  ├─ TopNav.js                  # public top nav, reflects auth state
│  ├─ Ticker.js                  # scrolling price tape (fetches /api/market)
│  ├─ MarketSnapshot.js          # 5-card market grid (fetches /api/market)
│  ├─ Spark.js                   # canvas sparkline chart
│  ├─ VideoGrid.js               # video cards w/ YouTube thumbnails + save toggle
│  ├─ ResourceList.js            # resource cards w/ premium unlock modal + save toggle
│  ├─ ContactForm.js             # contact form (front-end only; simulated send)
│  ├─ Footer.js                  # site footer (full + minimal variants)
│  ├─ AuthForm.js                # the actual sign-in / sign-up logic
│  ├─ DashboardSidebar.js        # dashboard left nav + logout
│  ├─ AdminClient.js             # the entire admin UI + CRUD (big client component)
│  └─ Toast.js                   # ToastProvider context + useToast() hook
│
├─ lib/supabase/
│  ├─ client.js                  # createClient() for the BROWSER (client components)
│  ├─ server.js                  # createClient() for the SERVER (RSC, routes, actions)
│  └─ middleware.js              # updateSession(): refresh token + guard protected routes
│
├─ middleware.js                 # Next.js middleware entry → calls updateSession()
├─ next.config.mjs
├─ jsconfig.json                 # path alias: "@/..." → project root
├─ .env.local                    # Supabase URL + anon key (NOT committed)
├─ .env.example                  # template for .env.local
├─ supabase/migrations/          # SQL to recreate the DB from scratch (see §6)
└─ legacy/                       # the original static HTML/CSS/JS prototype
```

**Path alias:** import from the root with `@/`, e.g.
`import { createClient } from "@/lib/supabase/server"`.

---

## 4. Environment variables

Defined in `.env.local` (already populated for the connected project). Copy
`.env.example` → `.env.local` if you clone fresh.

| Variable                        | What it is                                                    |
| ------------------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | `https://<project-ref>.supabase.co`                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The publishable/anon key. Safe to expose; RLS does the security. |

Both are `NEXT_PUBLIC_*` because the browser client needs them. **There is no
service-role key in this project** — every DB call goes through RLS as either the
`anon` or `authenticated` role. If you add server-only privileged operations,
introduce a `SUPABASE_SERVICE_ROLE_KEY` (server-only, never `NEXT_PUBLIC`).

Find these values in: Supabase Dashboard → Project Settings → API.

---

## 5. How auth works

Auth is **Supabase email/password**, with sessions stored in cookies via
`@supabase/ssr` so both Server Components and the browser see the same session.

There are **three** Supabase client factories — use the right one:

| File                          | Use it in                                   | Why                                            |
| ----------------------------- | ------------------------------------------- | ---------------------------------------------- |
| `lib/supabase/client.js`      | Client components (`"use client"`)          | Reads/writes the session in browser cookies    |
| `lib/supabase/server.js`      | Server Components, Route Handlers, Actions  | Reads cookies via `next/headers`               |
| `lib/supabase/middleware.js`  | `middleware.js` only                        | Refreshes the token on every request           |

**Request lifecycle:**

1. `middleware.js` runs on (almost) every request and calls `updateSession()`.
   It calls `supabase.auth.getUser()` which refreshes the token and re-sets
   cookies, then **guards routes**: any request to `/dashboard/*` or `/admin/*`
   without a user is redirected to `/auth?redirect=<path>`.
2. Page Server Components call `createClient()` (server) → `auth.getUser()` to
   read the current user and fetch data scoped by RLS.
3. `components/AuthForm.js` performs sign-in/sign-up with the **browser** client
   (`signInWithPassword` / `signUp`). On success it `router.push()`es to the
   redirect target and calls `router.refresh()` so the server re-renders with the
   new session.

**Sign-up → profile:** A Postgres trigger (`on_auth_user_created`) automatically
inserts a `public.profiles` row whenever a user is created in `auth.users`,
copying `full_name` (from sign-up metadata) and `email`. New profiles default to
`role = 'user'`, `is_premium = false`.

**Admin vs user:** authorization is the `profiles.role` column.
- Middleware only checks "is there a user" for `/admin`.
- `app/admin/page.js` additionally checks `role === 'admin'` and redirects
  non-admins to `/dashboard`.
- The database enforces it for real via the `is_admin()` function used in RLS
  write policies (so even a crafted API call can't write content unless admin).

---

## 6. The database (Supabase)

Project ref: `uwmowgvmmzbwladpqbgb` (region eu-west-3).

### Applying / recreating the schema

The schema was applied as four migrations (also saved in
[`supabase/migrations/`](./supabase/migrations) so you can recreate the DB on a
fresh project):

| Order | Migration                  | What it does                                            |
| ----- | -------------------------- | ------------------------------------------------------- |
| 1     | `init_jfx_schema`          | Creates all tables + `handle_new_user()` trigger + `is_admin()` |
| 2     | `enable_rls_policies`      | Enables RLS and creates every policy                    |
| 3     | `seed_content`             | Inserts the starter videos/resources/events/blogs/etc.  |
| 4     | `harden_trigger_function`  | Revokes public EXECUTE on the trigger function          |

To apply on a new project, run the files in `supabase/migrations/` in order
(Supabase SQL Editor, or `supabase db push` with the CLI).

### Tables

| Table             | Purpose                                          | Key columns                                                              |
| ----------------- | ------------------------------------------------ | ------------------------------------------------------------------------ |
| `profiles`        | 1:1 with `auth.users`; app-level user data       | `id` (FK→auth.users), `full_name`, `email`, `role`('user'/'admin'), `is_premium`, `courses_progress`, `win_rate` |
| `videos`          | Video library                                    | `title`, `duration`, `quality`, `tier`('FREE'/'PREMIUM'), `views`, `youtube_url` |
| `resources`       | Downloadable resources                           | `title`, `type`('PDF'/'PPTX'/'Book'), `tier`, `link`, `description`      |
| `events`          | Upcoming & past events                           | `title`, `event_date`, `mode`, `description`, `presenters`, `link`, `is_past` |
| `blogs`           | Blog posts                                       | `title`, `body`, `published_at`                                          |
| `testimonials`    | Landing-page reviews                             | `quote`, `name`, `role`                                                  |
| `faqs`            | FAQ accordion on `/home`                         | `question`, `answer`                                                     |
| `saved_videos`    | Join: which user saved which video               | `user_id`, `video_id` (composite PK)                                     |
| `saved_resources` | Join: which user saved which resource            | `user_id`, `resource_id` (composite PK)                                  |

> Note: `event_date`, `published_at`, `duration`, `views` are stored as **text**
> (e.g. `"Jun 28"`, `"18:24"`, `"12.4k"`) to match the original design. If you
> need sorting/filtering by real dates, migrate these to `date`/`timestamptz`.

### Functions & triggers

- `handle_new_user()` — `SECURITY DEFINER` trigger fn; inserts a profile on
  signup. EXECUTE is revoked from `anon`/`authenticated` (it only runs as a trigger).
- `is_admin()` — `SECURITY DEFINER`, returns `true` if the current `auth.uid()`
  has `role = 'admin'`. Used inside RLS write policies. **Do not** revoke EXECUTE
  on this one — RLS evaluates it as the calling role.

### Row Level Security (the security model)

RLS is ON for every table. Summary:

- **Content tables** (`videos`, `resources`, `events`, `blogs`, `testimonials`,
  `faqs`): anyone (even logged-out) can `SELECT`; only admins (`is_admin()`) can
  `INSERT/UPDATE/DELETE`.
- **`profiles`**: a user can read/update only their own row; admins can read all.
- **`saved_videos` / `saved_resources`**: a user can only read/write rows where
  `user_id = auth.uid()`.

Because of this, the browser client can safely write saves and (for admins)
content directly — the database rejects anything the policies don't allow.

### Check security/perf advisories

After any schema change, run the Supabase advisors (Dashboard → Advisors, or the
MCP `get_advisors`). Current known WARNs are about `SECURITY DEFINER` functions
being callable; `is_admin()` is intentionally left as-is (needed by RLS).

---

## 7. Pages explained

All pages are **Server Components** unless noted; they fetch with the server
Supabase client so data is rendered on the server (good for SEO + no flash).
Most set `export const dynamic = "force-dynamic"` because content depends on the
logged-in user / live data.

- **`/` (`app/page.js`)** — landing page. Fetches latest 4 `videos` and 3
  `testimonials`. Renders hero (with `Spark` chart), services, video preview,
  testimonials, contact form, footer.
- **`/home` (`app/home/page.js`)** — content hub. Fetches videos, resources,
  events (split into upcoming/past), blogs, and faqs. If logged in, also fetches
  the user's saved IDs + premium flag so save toggles and premium gating reflect
  reality. Renders the live `MarketSnapshot` and the FAQ accordion.
- **`/auth` (`app/auth/page.js`)** — thin shell that renders `<AuthForm>` inside
  `<Suspense>` (because `AuthForm` uses `useSearchParams`).
- **`/dashboard` (`app/dashboard/page.js`)** — protected. Redirects to `/auth` if
  no user. Loads the profile, the user's saved videos/resources (via PostgREST
  joins like `saved_videos(video_id, videos(*))`), and a recommended video.
  Shows KPI cards from profile data.
- **`/admin` (`app/admin/page.js`)** — admin-only. Redirects non-admins to
  `/dashboard`. Loads all content + counts, then hands off to `<AdminClient>`.

---

## 8. Components explained

- **`Toast.js`** — `ToastProvider` wraps the app in `layout.js`. Use
  `const { showToast } = useToast()` then `showToast("message", "success" | "error")`.
- **`TopNav.js`** — public nav. Subscribes to `onAuthStateChange`; shows
  "Dashboard" when logged in, else "Log in / Register".
- **`Ticker.js` / `MarketSnapshot.js`** — both fetch `/api/market` on mount and
  refresh every 30s. Ticker = scrolling tape; Snapshot = 5 cards.
- **`Spark.js`** — dependency-free canvas line chart. Pass `points={[...]}`.
- **`VideoGrid.js`** — renders video cards. Extracts the YouTube ID from
  `youtube_url` and shows `https://i.ytimg.com/vi/<id>/hqdefault.jpg` as the
  thumbnail. Clicking opens the video. With `savable` + `savedIds`, shows a
  star toggle that writes to `saved_videos` (requires login).
- **`ResourceList.js`** — resource cards. FREE → "download" (opens `link` +
  toast). PREMIUM → opens a (mock) payment modal unless `isPremiumUser`. Optional
  save toggle to `saved_resources`.
- **`AuthForm.js`** — the real auth logic (see §5). Has friendly error mapping
  (rate limit, bad credentials, unconfirmed email).
- **`DashboardSidebar.js`** — dashboard nav; shows an "Admin" link only when
  `isAdmin`; handles logout via `supabase.auth.signOut()`.
- **`AdminClient.js`** — the whole admin UI. Tab state + local copies of each
  content list. Insert/delete go straight to Supabase via the browser client
  (allowed by RLS because the user is admin), then update local state +
  `router.refresh()`.
- **`ContactForm.js`** — front-end only. There is **no mailer wired up**; it
  simulates a send and toasts. Wire to an email service / Supabase Edge Function
  if you need real delivery.

---

## 9. Live market data

`app/api/market/route.js` is a cached (30s) JSON route that aggregates three
free, **keyless** providers and always falls back to sane defaults if one is down:

| Asset(s)              | Provider     | Endpoint                                                        |
| --------------------- | ------------ | -------------------------------------------------------------- |
| BTC, ETH              | CoinGecko    | `/api/v3/simple/price?...&include_24hr_change=true`            |
| EUR/USD, GBP/USD      | Frankfurter  | `/latest` and `/<yesterday>` (ECB rates; computes daily change) |
| Gold, AAPL, TSLA, NASDAQ | Yahoo Finance | `/v8/finance/chart/<symbol>` (needs a `User-Agent` header)  |

Response shape:

```json
{
  "snapshot": [ { "label", "sym", "price", "change", "up" }, ... ],  // 5 cards
  "ticker":   [ { "sym", "price", "up" }, ... ],                     // 8 symbols
  "updated":  1700000000000
}
```

Notes:
- FX `change` can read `+0.00%` when markets are closed (yesterday == today rate). That's correct, not a bug.
- If a provider rate-limits/changes, the `FALLBACK` map keeps the UI populated.
  To add an asset, extend `FALLBACK`, the relevant `getX()` fn, and the
  `snapshot`/`tickerSyms` arrays.

---

## 10. Admin area & content management

Log in as an admin and go to `/admin`. Tabs: Videos, Resources, Blog posts,
Events, FAQs. Each tab has an "add" form and a table with delete buttons. Writes
hit Supabase directly and are allowed only because `is_admin()` is true.

**Videos:** paste a YouTube URL — the thumbnail is derived automatically from the
ID, and clicking the card opens that video. Set tier FREE/PREMIUM.

To make another account an admin:

```sql
update public.profiles set role = 'admin' where email = 'someone@example.com';
```

---

## 11. Common tasks (how to…)

**Add a page:** create `app/<route>/page.js`. For data, use the server client:

```js
import { createClient } from "@/lib/supabase/server";
export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from("videos").select("*");
  return /* ... */;
}
```

**Add a protected page:** put it under a path matched by middleware, or add the
path prefix to the `isProtected` check in `lib/supabase/middleware.js`, and
re-check the user in the page.

**Read data in a client component:**

```js
"use client";
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();
const { data } = await supabase.from("resources").select("*");
```

**Add a table:** write a migration (CREATE TABLE), `ALTER TABLE ... ENABLE ROW
LEVEL SECURITY`, and add policies (copy the patterns in
`enable_rls_policies`). Without policies, RLS denies everything.

**Disable the signup email step** (instant login, no email rate limit): Supabase
Dashboard → Authentication → Sign In / Providers → Email → turn off **Confirm email**.

---

## 12. Gotchas & troubleshooting

- **`Error: Cannot find module './<n>.js'` from `.next`** — happens if you run
  `npm run build` while `npm run dev` is running (the build overwrites the dev
  server's chunks). **Fix:** stop the server, `rm -rf .next`, `npm run dev`. Don't
  run `build` and `dev` against the same folder at once.
- **Signup 429 / "rate limit"** — Supabase's built-in confirmation-email sender
  is limited (~2–3/hour). It's only hit when testing many signups; it resets
  itself. Real fix: disable Confirm email (above) or configure custom SMTP.
- **Signup says "email address is invalid"** — GoTrue rejects some domains (e.g.
  `@example.com`). Use a real-looking domain like `@gmail.com` when testing.
- **Edge Runtime warning about `process.version`** during build — harmless; comes
  from `@supabase/supabase-js` in the middleware bundle.
- **`npm audit` flags Next.js** — the only "fix" is the major jump to Next 16
  (React 19). We stayed on the latest patched 14.2.x for stability. Upgrade
  deliberately, not via `audit fix --force`.
- **Thumbnails not showing** — the card needs a valid `youtube_url`. The ID is
  parsed by `youTubeId()` in `VideoGrid.js`.

---

## 13. Deployment

Designed for **Vercel** (zero-config for Next.js):

1. Push to a Git repo and import into Vercel.
2. Set env vars `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   in Vercel project settings.
3. In Supabase → Authentication → URL Configuration, add your production URL to
   **Site URL** and **Redirect URLs** (so email links / OAuth return correctly).
4. Deploy. Middleware, Server Components, and the `/api/market` route all run on
   Vercel's serverless/edge runtime out of the box.

Any Node host that supports Next.js 14 works too (`npm run build` then
`npm run start`).

---

## 14. Roadmap / not-yet-built

Things intentionally left as next steps:

- **Premium gating on videos** (currently only resources gate on `is_premium`).
- **Real payments** — the premium "Pay & Unlock" modal is a mock. Integrate
  Stripe (or Supabase + Stripe webhooks) and flip `profiles.is_premium`.
- **Password reset** — add `resetPasswordForEmail` + an `/auth/update-password` page.
- **Profile/settings page** — let users edit `full_name`, avatar, etc.
- **Contact form delivery** — wire `ContactForm` to an email service / Edge Function.
- **Real dates** — convert text date columns to proper date types if you need
  sorting, reminders, or calendar features.
- **Image uploads** — admin forms have file inputs in the prototype; wire them to
  Supabase Storage.

---

_Original static prototype preserved in [`/legacy`](./legacy)._
