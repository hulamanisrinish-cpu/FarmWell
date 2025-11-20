-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.preferences enable row level security;
alter table public.ingestions_weather enable row level security;
alter table public.recommendations enable row level security;
-- ingestions_prices is regional/public; keep RLS off or add restrictive policies as needed

-- Helper policies
create policy if not exists "profiles_self_access"
  on public.profiles for all
  using (id = auth.uid())
  with check (id = auth.uid());

create policy if not exists "devices_by_owner"
  on public.devices for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy if not exists "preferences_by_owner"
  on public.preferences for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy if not exists "ing_weather_by_owner"
  on public.ingestions_weather for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy if not exists "recs_by_owner"
  on public.recommendations for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
