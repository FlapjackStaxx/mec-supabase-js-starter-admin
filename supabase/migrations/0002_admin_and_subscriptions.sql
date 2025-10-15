
-- Admin + subscription management and support utilities

create type if not exists admin_role as enum ('super_admin','support');

create table if not exists app_admins (
  user_id uuid primary key,
  role admin_role not null default 'support',
  created_at timestamptz default now()
);

-- Subscriptions table if not created yet in 0001 (no-op if exists)
do $$ begin
  if not exists (select 1 from pg_type where typname = 'subscription_status') then
    create type subscription_status as enum ('active','trialing','past_due','canceled','incomplete','incomplete_expired','unpaid');
  end if;
end $$;

create table if not exists subscriptions (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  stripe_subscription_id text unique not null,
  status subscription_status not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists billing_customers (
  user_id uuid primary key references profiles(id) on delete cascade,
  stripe_customer_id text unique not null,
  created_at timestamptz default now()
);

alter table app_admins enable row level security;
alter table subscriptions enable row level security;
alter table billing_customers enable row level security;

-- Policies: Site-wide read for admins (checked in SQL using auth.jwt())
-- Note: For admin console we will use service role on server-side which bypasses RLS,
-- but we add select policies so support users (non-service) can read safely if needed.

-- Helper function to check if current user is admin (based on app_admins table)
create or replace function public.is_admin() returns boolean language sql stable as $$
  select exists(select 1 from app_admins a where a.user_id = auth.uid());
$$;

-- Allow admins to read everything
create policy "admins can read subscriptions" on subscriptions
  for select using (public.is_admin());

create policy "admins can read billing_customers" on billing_customers
  for select using (public.is_admin());

create policy "admins can read app_admins" on app_admins
  for select using (public.is_admin());

-- For writes, prefer server-side service role. Do not allow client writes by default.
create policy "block writes to subscriptions by clients" on subscriptions
  for all using (false) with check (false);

create policy "block writes to billing_customers by clients" on billing_customers
  for all using (false) with check (false);

create policy "block writes to app_admins by clients" on app_admins
  for all using (false) with check (false);
