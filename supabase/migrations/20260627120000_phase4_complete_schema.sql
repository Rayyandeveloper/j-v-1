-- Phase 4: Complete JARVIS OS schema, storage, and RLS

-- ---------------------------------------------------------------------------
-- PROFILES
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "users_read_own_profile" on public.profiles;
drop policy if exists "users_update_own_profile" on public.profiles;
drop policy if exists "users_insert_own_profile" on public.profiles;

create policy "users_read_own_profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "users_update_own_profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "users_insert_own_profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- TASKS (extend existing table)
-- ---------------------------------------------------------------------------
alter table public.tasks add column if not exists description text default '';
alter table public.tasks add column if not exists priority text not null default 'medium';
alter table public.tasks add column if not exists due_date date;
alter table public.tasks add column if not exists completed boolean not null default false;

alter table public.tasks enable row level security;

drop policy if exists "users_manage_own_tasks" on public.tasks;
create policy "users_manage_own_tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- GOALS (extend existing table)
-- ---------------------------------------------------------------------------
alter table public.goals add column if not exists description text default '';
alter table public.goals add column if not exists progress integer not null default 0;
alter table public.goals add column if not exists deadline date;
alter table public.goals add column if not exists status text not null default 'not-started';
alter table public.goals add column if not exists category text not null default 'other';

alter table public.goals enable row level security;

drop policy if exists "users_manage_own_goals" on public.goals;
create policy "users_manage_own_goals"
  on public.goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- NOTES (extend existing table)
-- ---------------------------------------------------------------------------
alter table public.notes add column if not exists content text default '';
alter table public.notes add column if not exists updated_at timestamptz not null default now();

alter table public.notes enable row level security;

drop policy if exists "users_manage_own_notes" on public.notes;
create policy "users_manage_own_notes"
  on public.notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- CHAT HISTORY
-- ---------------------------------------------------------------------------
create table if not exists public.chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists chat_history_user_id_created_at_idx
  on public.chat_history (user_id, created_at desc);

alter table public.chat_history enable row level security;

drop policy if exists "users_manage_own_chat_history" on public.chat_history;
create policy "users_manage_own_chat_history"
  on public.chat_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- ROADMAPS
-- ---------------------------------------------------------------------------
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists roadmaps_user_id_created_at_idx
  on public.roadmaps (user_id, created_at desc);

alter table public.roadmaps enable row level security;

drop policy if exists "users_manage_own_roadmaps" on public.roadmaps;
create policy "users_manage_own_roadmaps"
  on public.roadmaps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- AUTO-CREATE PROFILE ON SIGNUP
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- AVATAR STORAGE
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

drop policy if exists "avatar_public_read" on storage.objects;
drop policy if exists "avatar_authenticated_upload" on storage.objects;
drop policy if exists "avatar_owner_update" on storage.objects;
drop policy if exists "avatar_owner_delete" on storage.objects;

create policy "avatar_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatar_authenticated_upload"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatar_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatar_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ---------------------------------------------------------------------------
-- REALTIME
-- ---------------------------------------------------------------------------
alter table public.tasks replica identity full;
alter table public.goals replica identity full;
alter table public.notes replica identity full;
alter table public.chat_history replica identity full;
alter table public.roadmaps replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.tasks;
  alter publication supabase_realtime add table public.goals;
  alter publication supabase_realtime add table public.notes;
  alter publication supabase_realtime add table public.chat_history;
  alter publication supabase_realtime add table public.roadmaps;
exception
  when duplicate_object then null;
end $$;
