-- create table tasks (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid references auth.users(id) on delete cascade,
--   title text not null,
--   completed boolean default false,
--   created_at timestamptz default now()
-- );

-- create table goals (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid references auth.users(id) on delete cascade,
--   title text not null,
--   progress integer default 0,
--   created_at timestamptz default now()
-- );

-- create table notes (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid references auth.users(id) on delete cascade,
--   title text,
--   content text,
--   created_at timestamptz default now()
-- );



-- TASKS TABLE
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  description text,
  completed boolean default false,
  created_at timestamptz default now()
);

-- GOALS TABLE
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  description text,
  progress integer default 0,
  created_at timestamptz default now()
);

-- NOTES TABLE
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text,
  content text,
  created_at timestamptz default now()
);

-- ENABLE RLS
alter table public.tasks enable row level security;
alter table public.goals enable row level security;
alter table public.notes enable row level security;

-- TASKS POLICY
create policy "users_manage_own_tasks"
on public.tasks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- GOALS POLICY
create policy "users_manage_own_goals"
on public.goals
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- NOTES POLICY
create policy "users_manage_own_notes"
on public.notes
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);