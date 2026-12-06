-- Penguino Supabase Schema & Row Level Security (RLS)
-- Run this SQL in your Supabase project's SQL Editor.

-- 1. Decks
create table if not exists public.decks (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null,
  description text,
  folder_id text,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  last_played_at timestamptz,
  best_score integer,
  is_starter boolean not null default false,
  primary key (user_id, id)
);

alter table public.decks enable row level security;

create policy "Users can manage their own decks"
  on public.decks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Folders
create table if not exists public.folders (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.folders enable row level security;

create policy "Users can manage their own folders"
  on public.folders
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Quiz Attempts
create table if not exists public.quiz_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  deck_id text not null,
  deck_title text not null,
  completed_at timestamptz not null default now(),
  score_percent integer not null,
  earned_points numeric not null,
  total_points numeric not null,
  max_streak integer not null default 0,
  passed boolean not null default false,
  mode text not null,
  results jsonb not null default '[]'::jsonb,
  primary key (user_id, id)
);

alter table public.quiz_attempts enable row level security;

create policy "Users can manage their own quiz attempts"
  on public.quiz_attempts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. User Stats & Custom Prompt
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  best_streak integer not null default 0,
  quizzes_completed integer not null default 0,
  custom_prompt text,
  updated_at timestamptz not null default now()
);

alter table public.user_stats enable row level security;

create policy "Users can manage their own stats"
  on public.user_stats
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. App Likes (supports both signed-in users and guest devices)
create table if not exists public.app_likes (
  voter_key text primary key,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.app_likes enable row level security;

create policy "Anyone can view likes"
  on public.app_likes
  for select
  using (true);

create policy "Anyone can add a like"
  on public.app_likes
  for insert
  with check (true);

create policy "Anyone can remove their own like"
  on public.app_likes
  for delete
  using (true);

-- 6. Feedback
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  category text not null default 'general',
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

create policy "Anyone can submit feedback"
  on public.feedback
  for insert
  with check (true);

create policy "Users can read their own feedback"
  on public.feedback
  for select
  using (auth.uid() = user_id);

-- 7. Shared Quizzes & Folders (short-code sharing via QR / link)
create table if not exists public.shared_items (
  code text primary key,
  kind text not null check (kind in ('deck', 'folder')),
  title text not null,
  payload jsonb not null,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.shared_items enable row level security;

create policy "Anyone can view shared items"
  on public.shared_items
  for select
  using (true);

create policy "Anyone can create shared items"
  on public.shared_items
  for insert
  with check (true);
