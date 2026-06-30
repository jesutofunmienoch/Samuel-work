-- ============================================================
-- JFX Trading Platform — starter content seed
-- Run order: 3 of 4
-- Video URLs point to real, embeddable trading-education videos.
-- ============================================================

-- VIDEOS
insert into public.videos (title, duration, quality, tier, views, youtube_url) values
  ('Reading Order Flow Like a Pro',     '18:24', '1080p', 'FREE',    '12.4k', 'https://www.youtube.com/watch?v=93QSoSMjOxs'),
  ('Risk Management Framework',         '24:10', '4K',    'PREMIUM', '8.1k',  'https://www.youtube.com/watch?v=tgazikLDq_w'),
  ('FX Session Liquidity Sweeps',       '15:47', '720p',  'FREE',    '19.2k', 'https://www.youtube.com/watch?v=gHuPVD_aI6Q'),
  ('Building a Trading Journal System', '21:03', '1080p', 'PREMIUM', '5.6k',  'https://www.youtube.com/watch?v=Y3-MLjxUoFI');

-- RESOURCES
insert into public.resources (title, type, tier) values
  ('Weekly Bias Worksheet',     'PDF',  'FREE'),
  ('Entry Checklist Template',  'PPTX', 'FREE'),
  ('Advanced Risk Model Sheet', 'PPTX', 'PREMIUM'),
  ('Macro Calendar Pack',       'PDF',  'PREMIUM');

-- EVENTS (upcoming)
insert into public.events (title, event_date, mode, is_past) values
  ('FOMC Live Breakdown',    'Jun 28', 'Telegram', false),
  ('Q&A: Building Your Edge', 'Jul 03', 'Zoom',     false);
-- EVENTS (past)
insert into public.events (title, event_date, mode, is_past) values
  ('FX Session Liquidity Workshop', 'May 14', 'Zoom',     true),
  ('Risk Management AMA',           'Apr 22', 'Telegram', true),
  ('Q1 Trading Review',             'Mar 30', 'Zoom',     true);

-- BLOGS
insert into public.blogs (title, published_at, body) values
  ('Why Most Retail Traders Blow Accounts', 'Jun 12', 'Most retail accounts fail not from bad entries but from the absence of a risk framework. In this post we break down position sizing, the 1% rule, and why protecting capital beats chasing returns.'),
  ('Three Setups I Actually Trade', 'Jun 18', 'Cutting through the noise: the three repeatable setups that make up the bulk of my trading — liquidity sweeps, order-block retests, and session opens.');

-- TESTIMONIALS
insert into public.testimonials (quote, name, role) values
  ('Six months in and my biggest change isn''t entries — it''s that I finally have a risk plan I follow.', 'Tunde O.', 'Forex, 8 months'),
  ('The weekly review calls caught mistakes I didn''t even know I was repeating.', 'Chiamaka N.', 'Crypto, 1 year'),
  ('First mentor who actually shows the losing trades too.', 'David K.', 'Indices, 4 months');

-- FAQS
insert into public.faqs (question, answer) values
  ('Do I need prior experience to join?', 'No. The curriculum starts from market-structure basics and builds up to advanced risk modelling, so beginners and experienced traders both have a clear path.'),
  ('Is this financial advice?', 'No. All content is educational. We teach a process and risk framework — you are responsible for your own trading decisions.'),
  ('What is the difference between FREE and PREMIUM?', 'FREE content covers the fundamentals and selected lessons. PREMIUM unlocks the full video library, advanced resource sheets, and live signal breakdowns.');
