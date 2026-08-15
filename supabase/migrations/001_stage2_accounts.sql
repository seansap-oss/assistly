-- Assistly Stage 2: accounts, onboarding and per-user preferences.
-- Run this migration in a new Supabase project before adding browser credentials.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Assistly User' check (char_length(display_name) between 1 and 120),
  avatar_url text,
  location text not null default '',
  language text not null default 'English',
  timezone text not null default 'UTC',
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  digest_time time not null default '08:00',
  digest_frequency text not null default 'daily' check (digest_frequency in ('daily', 'weekdays', 'weekly')),
  digest_timezone text not null default 'UTC',
  notify_critical boolean not null default true,
  notify_important boolean not null default true,
  notify_product boolean not null default false,
  email_digest boolean not null default true,
  push_digest boolean not null default false,
  first_source_preference text not null default 'email' check (first_source_preference in ('email', 'rss', 'url')),
  appearance text not null default 'system' check (appearance in ('system', 'light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  interest_key text not null check (char_length(interest_key) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (user_id, interest_key)
);

create table if not exists public.user_starter_modules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_key text not null check (char_length(module_key) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (user_id, module_key)
);

create table if not exists public.account_audit_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (char_length(action) between 1 and 120),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists user_interests_user_id_idx on public.user_interests(user_id);
create index if not exists user_starter_modules_user_id_idx on public.user_starter_modules(user_id);
create index if not exists account_audit_log_user_id_idx on public.account_audit_log(user_id);
create index if not exists account_audit_log_created_at_idx on public.account_audit_log(created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists user_preferences_set_updated_at on public.user_preferences;
create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();

create or replace function public.handle_new_assistly_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, timezone)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(new.email, 'Assistly User'), '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'UTC')
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_assistly on auth.users;
create trigger on_auth_user_created_assistly
after insert on auth.users
for each row execute function public.handle_new_assistly_user();

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_interests enable row level security;
alter table public.user_starter_modules enable row level security;
alter table public.account_audit_log enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "preferences_select_own" on public.user_preferences;
create policy "preferences_select_own" on public.user_preferences
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "preferences_insert_own" on public.user_preferences;
create policy "preferences_insert_own" on public.user_preferences
for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "preferences_update_own" on public.user_preferences;
create policy "preferences_update_own" on public.user_preferences
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "interests_select_own" on public.user_interests;
create policy "interests_select_own" on public.user_interests
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "interests_insert_own" on public.user_interests;
create policy "interests_insert_own" on public.user_interests
for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "interests_delete_own" on public.user_interests;
create policy "interests_delete_own" on public.user_interests
for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "modules_select_own" on public.user_starter_modules;
create policy "modules_select_own" on public.user_starter_modules
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "modules_insert_own" on public.user_starter_modules;
create policy "modules_insert_own" on public.user_starter_modules
for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "modules_delete_own" on public.user_starter_modules;
create policy "modules_delete_own" on public.user_starter_modules
for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "audit_select_own" on public.account_audit_log;
create policy "audit_select_own" on public.account_audit_log
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "audit_insert_own" on public.account_audit_log;
create policy "audit_insert_own" on public.account_audit_log
for insert to authenticated
with check ((select auth.uid()) = user_id);

-- No public or anonymous policies are created. The browser must use only the
-- publishable/anon key; never place the Supabase service-role key in Assistly.
