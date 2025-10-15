-- =======================================================
--  My Easy Chores - Supabase schema (Full version)
--  Author: Obiwan / Stephen
--  Purpose: Production-ready schema with households, chores,
--           assignments, rewards, redemptions, children, and sessions.
-- =======================================================

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ==============
-- USERS / PROFILES
-- ==============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text check (role in ('owner','parent')) default 'parent',
  created_at timestamptz default now()
);

-- ==============
-- HOUSEHOLDS
-- ==============
create table public.households (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

create table public.household_members (
  household_id uuid references public.households(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text check (role in ('owner','parent')) not null default 'parent',
  created_at timestamptz default now(),
  primary key (household_id, user_id)
);

-- ==============
-- CHILDREN
-- ==============
create table public.children (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  pin_hash text not null,
  avatar_url text,
  theme text default 'light',
  points integer not null default 0,
  created_at timestamptz default now()
);

-- ==============
-- CHORES
-- ==============
create type chore_cadence as enum ('once','daily','weekly','monthly','custom');

create table public.chores (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  description text,
  cadence chore_cadence not null default 'daily',
  difficulty int check (difficulty between 1 and 5) default 2,
  value_points int not null default 10,
  active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- ==============
-- ASSIGNMENTS
-- ==============
create type assignment_status as enum ('assigned','completed','approved','rejected');

create table public.assignments (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  chore_id uuid not null references public.chores(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  due_date date not null,
  status assignment_status not null default 'assigned',
  notes text,
  proof_url text,
  completed_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz default now()
);

-- ==============
-- REWARDS / REDEMPTIONS
-- ==============
create table public.rewards (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  description text,
  cost_points int not null check (cost_points > 0),
  stock int,
  active boolean not null default true,
  created_at timestamptz default now()
);

create type redemption_status as enum ('requested','approved','fulfilled','rejected');

create table public.redemptions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  reward_id uuid not null references public.rewards(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  status redemption_status not null default 'requested',
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ==============
-- STREAKS (optional)
-- ==============
create table public.streaks (
  child_id uuid not null references public.children(id) on delete cascade,
  date date not null,
  count int not null default 1,
  primary key (child_id, date)
);

-- ==============
-- CHILD SESSIONS (PIN login)
-- ==============
create table public.child_sessions (
  token text primary key,
  child_id uuid not null references public.children(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- ==============
-- BILLING / SUBSCRIPTIONS
-- ==============
create type subscription_status as enum ('active','trialing','past_due','canceled','incomplete','incomplete_expired','unpaid');

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  stripe_subscription_id text unique not null,
  status subscription_status not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.billing_customers (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  stripe_customer_id text unique not null,
  created_at timestamptz default now()
);

-- ==============
-- INVITES / AUDIT LOGS
-- ==============
create table public.invites (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  email text not null,
  role text check (role in ('parent')) not null default 'parent',
  token text not null unique,
  created_at timestamptz default now(),
  accepted_at timestamptz
);

create table public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references public.households(id) on delete cascade,
  actor_user_id uuid references public.profiles(id),
  action text not null,
  meta jsonb,
  created_at timestamptz default now()
);

-- ==============
-- ENABLE RLS
-- ==============
alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.children enable row level security;
alter table public.chores enable row level security;
alter table public.assignments enable row level security;
alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;
alter table public.streaks enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_customers enable row level security;
alter table public.invites enable row level security;
alter table public.audit_logs enable row level security;
alter table public.child_sessions enable row level security;

-- ==============
-- POLICIES (base rules)
-- ==============
-- Users can read/write only their own household data
create policy "profiles_self_select" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id);

-- Members can see their household
create policy "members_see_household" on public.households
  for select using (exists (
    select 1 from public.household_members hm
    where hm.household_id = households.id and hm.user_id = auth.uid()
  ));

-- Shared policy pattern for all household-scoped tables
do $$
declare
  tbl text;
begin
  for tbl in select unnest(array[
    'household_members','children','chores','assignments','rewards',
    'redemptions','streaks','invites','audit_logs'
  ]) loop
    execute format($p$
      create policy "member_rw_%I" on public.%I
      for all using (exists (
        select 1 from public.household_members hm
        where hm.household_id = %I.household_id and hm.user_id = auth.uid()
      )) with check (exists (
        select 1 from public.household_members hm
        where hm.household_id = %I.household_id and hm.user_id = auth.uid()
      ));
    $p$, tbl, tbl, tbl, tbl);
  end loop;
end$$;

-- Lock child_sessions to server only
create policy "block_all_child_sessions" on public.child_sessions
  for all using (false) with check (false);
