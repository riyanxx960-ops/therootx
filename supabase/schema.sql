-- ============================================================
-- THEROOTX STUDIO — SUPABASE DATABASE SCHEMA
-- ------------------------------------------------------------
-- Run this ONCE in your Supabase project:
--   Supabase Dashboard -> SQL Editor -> New query -> paste ALL of
--   this file -> Run.  (Safe to run again; everything is IF NOT EXISTS
--   or CREATE OR REPLACE / DROP POLICY IF EXISTS.)
--
-- What it creates:
--   1. public.profiles — one row per account (name, phone, email)
--   2. public.orders   — project briefs (one row per submitted brief)
--   3. Row Level Security so a logged-in client can only read/create
--      their OWN profile and orders — never another client's data.
--   4. A trigger that auto-creates the profile row on signup.
--
-- After running this, paste your project URL + anon key into config.js.
-- Full setup steps: ../SUPABASE_SETUP.md
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1) PROFILES — public account details shown in the client portal
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create a profile row whenever someone signs up.
-- Name + phone come from the signUp() metadata saved by auth.js.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 2) ORDERS — project briefs submitted from the client dashboard
-- ------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  user_name text not null default '',
  user_phone text not null default '',
  user_email text not null default '',
  demo text not null default '',
  demo_name text not null default '',
  plan text not null default 'launch',
  domain_choice text not null default 'need' check (domain_choice in ('need', 'have')),
  domain_name text not null default '',
  business_name text not null default '',
  category text not null default '',
  city text not null default '',
  pages jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  deadline text not null default '',
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'review', 'progress', 'delivered', 'cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;

drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own orders" on public.orders;
create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

-- No update/delete policies for normal users on purpose: clients cannot edit
-- or delete their submitted briefs from the browser. The project owner can
-- view everything and update status / admin_notes from the Supabase Dashboard
-- (Table Editor -> orders, or SQL Editor) using the service-role access that
-- only the owner has. Clients never get the service-role key.
