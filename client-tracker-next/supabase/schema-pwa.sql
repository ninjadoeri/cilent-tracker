-- =====================================================================
-- PWA / Push notifications migration — run AFTER schema.sql
-- =====================================================================

-- FCM device tokens (one row per browser/device per user)
create table public.push_tokens (
  token      text primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index push_tokens_user_id_idx on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;

create policy "own push_tokens all" on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Tracks when a reminder push was last sent, so the every-minute cron
-- never sends the same reminder twice.
alter table public.clients
  add column if not exists last_notified_at timestamptz;
