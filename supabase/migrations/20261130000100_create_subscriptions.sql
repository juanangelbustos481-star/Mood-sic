create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan_id text not null check (plan_id in ('premium', 'family')),
  status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  seats_limit integer not null default 1 check (seats_limit between 1 and 6),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon;
grant select on public.subscriptions to authenticated;
drop policy if exists "Users can read their own subscription" on public.subscriptions;
create policy "Users can read their own subscription"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);
