-- UPSC Bytes cloud schema. Run once in the Supabase SQL editor.
-- Every table is protected by row-level security: a signed-in user can read and write only their own rows.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.question_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  qid text not null,
  reason text not null check (reason in ('wrong_answer', 'unclear', 'outdated', 'typo', 'other')),
  note text not null default '',
  ts timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

create index if not exists question_reports_user_idx on public.question_reports (user_id);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.progress enable row level security;
alter table public.question_reports enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "progress: own rows" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "question_reports: own rows" on public.question_reports
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "push_subscriptions: own rows" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
