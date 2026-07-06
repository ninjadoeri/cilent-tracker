-- =====================================================================
-- Client Tracker — Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Product catalog (shared across users)
-- ---------------------------------------------------------------------
create table public.products (
  id          text primary key,          -- e.g. 'PRD101'
  name        text not null,
  price_label text not null default '',  -- display string, e.g. '₹18,500'
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Clients
-- ---------------------------------------------------------------------
create table public.clients (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name           text not null,
  phone          text not null,
  alt_phones     text[] not null default '{}',
  email          text not null default '',
  address        text not null default '',
  status         text not null default 'New Lead' check (status in (
                   'New Lead','Interested','Contacted','Follow-up Pending',
                   'Waiting for Response','Product Explained','Payment Pending',
                   'Completed','Not Interested')),
  followup_date  date,
  followup_time  time,
  reminder_on    boolean not null default true,
  reminder_freq  text not null default 'Once' check (reminder_freq in ('Once','Daily','Weekly')),
  staff          text not null default '',
  last_contacted date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index clients_user_id_idx on public.clients (user_id);
create index clients_followup_date_idx on public.clients (followup_date);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Products a client is interested in
-- ---------------------------------------------------------------------
create table public.client_products (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients (id) on delete cascade,
  product_id text not null references public.products (id),
  qty        int  not null default 1 check (qty >= 1),
  interest   text not null default 'Medium' check (interest in ('High','Medium','Low')),
  status     text not null default 'Interested',
  created_at timestamptz not null default now(),
  unique (client_id, product_id)
);

create index client_products_client_id_idx on public.client_products (client_id);

-- ---------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------
create table public.notes (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients (id) on delete cascade,
  body       text not null,
  author     text not null default '',
  created_at timestamptz not null default now()
);

create index notes_client_id_idx on public.notes (client_id);

-- ---------------------------------------------------------------------
-- Activity timeline
-- ---------------------------------------------------------------------
create table public.activities (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients (id) on delete cascade,
  label      text not null,
  type       text not null default 'status' check (type in ('add','call','rem','prod','status','fu')),
  author     text not null default '',
  created_at timestamptz not null default now()
);

create index activities_client_id_idx on public.activities (client_id);

-- ---------------------------------------------------------------------
-- User settings (notification toggles from the Settings page)
-- ---------------------------------------------------------------------
create table public.user_settings (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  full_name       text not null default '',
  phone           text not null default '',
  notif_followup  boolean not null default true,
  notif_whatsapp  boolean not null default true,
  notif_daily     boolean not null default false,
  updated_at      timestamptz not null default now()
);

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.products        enable row level security;
alter table public.clients         enable row level security;
alter table public.client_products enable row level security;
alter table public.notes           enable row level security;
alter table public.activities      enable row level security;
alter table public.user_settings   enable row level security;

-- products: any signed-in user can read the catalog
create policy "products readable by authenticated"
  on public.products for select to authenticated using (true);

-- clients: owner-only CRUD
create policy "own clients select" on public.clients for select to authenticated
  using (user_id = auth.uid());
create policy "own clients insert" on public.clients for insert to authenticated
  with check (user_id = auth.uid());
create policy "own clients update" on public.clients for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own clients delete" on public.clients for delete to authenticated
  using (user_id = auth.uid());

-- child tables: access via owning client
create policy "own client_products all" on public.client_products for all to authenticated
  using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

create policy "own notes all" on public.notes for all to authenticated
  using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

create policy "own activities all" on public.activities for all to authenticated
  using (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid()));

create policy "own settings all" on public.user_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =====================================================================
-- Seed: product catalog
-- =====================================================================
insert into public.products (id, name, price_label) values
  ('PRD101', 'AquaPure RO Purifier',      '₹18,500'),
  ('PRD205', 'SolarMax Water Heater',     '₹32,000'),
  ('PRD301', 'BreezeCool Inverter AC',    '₹41,900'),
  ('PRD302', 'CleanAir Kitchen Chimney',  '₹24,750'),
  ('PRD410', 'UltraSoft Water Softener',  '₹27,300')
on conflict (id) do nothing;
