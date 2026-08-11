-- Expense reports table
create table if not exists public.expense_reports (
  id uuid primary key default gen_random_uuid(),
  month text not null,
  year text not null,
  main_expenses jsonb not null default '[]'::jsonb,
  grocery_items jsonb not null default '[]'::jsonb,
  received_from_musnad numeric not null default 0,
  grocery_sub_total numeric not null default 0,
  total numeric not null default 0,
  due numeric not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Heartbeat table to keep Supabase active (prevents 7-day pause on free tier)
create table if not exists public.db_heartbeat (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'manual',
  note text,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.expense_reports enable row level security;
alter table public.db_heartbeat enable row level security;

-- Authenticated users can insert reports (in-house app only)
create policy "Authenticated users can insert reports"
  on public.expense_reports for insert
  to authenticated
  with check (true);

-- Authenticated users (admin) can read/update/delete reports
create policy "Authenticated users can read reports"
  on public.expense_reports for select
  to authenticated
  using (true);

create policy "Authenticated users can update reports"
  on public.expense_reports for update
  to authenticated
  using (true);

create policy "Authenticated users can delete reports"
  on public.expense_reports for delete
  to authenticated
  using (true);

-- Heartbeat: service role only (via API route with service key)
-- No public policies on db_heartbeat — accessed via service role key only

-- Index for admin listing
create index if not exists expense_reports_created_at_idx
  on public.expense_reports (created_at desc);
