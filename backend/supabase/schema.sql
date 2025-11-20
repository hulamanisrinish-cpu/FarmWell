-- Enable required extensions
create extension if not exists pgcrypto;

-- USER-SCOPED TABLES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  home_timezone text,
  location_lat double precision,
  location_lon double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text,
  power_watts integer,
  is_critical boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists devices_user_id_idx on public.devices(user_id);

create table if not exists public.preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  comfort_temp_min numeric,
  comfort_temp_max numeric,
  max_defer_hours integer,
  quiet_hours_start text,
  quiet_hours_end text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists preferences_user_id_idx on public.preferences(user_id);

-- INGESTIONS (snapshots)
create table if not exists public.ingestions_weather (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ts timestamptz not null default now(),
  payload_json jsonb not null
);
create index if not exists ing_weath_user_ts_idx on public.ingestions_weather(user_id, ts desc);

create table if not exists public.ingestions_prices (
  id uuid primary key default gen_random_uuid(),
  region_code text not null,
  ts timestamptz not null default now(),
  payload_json jsonb not null
);
create index if not exists ing_prices_region_ts_idx on public.ingestions_prices(region_code, ts desc);

-- RECOMMENDATIONS
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  computed_at timestamptz not null default now(),
  valid_from timestamptz,
  valid_to timestamptz,
  items_json jsonb not null,
  score integer
);
create index if not exists rec_user_computed_idx on public.recommendations(user_id, computed_at desc);

-- ANALYTICS EVENTS
create table if not exists public.events_analytics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_name text not null,
  properties_json jsonb,
  ts timestamptz not null default now()
);
create index if not exists events_analytics_user_ts_idx on public.events_analytics(user_id, ts desc);
