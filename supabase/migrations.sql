-- Enable uuid & crypto extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- profiles
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  pro boolean default false,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "read own profile"
  on profiles for select using (auth.uid() = id);
create policy "upsert own profile"
  on profiles for insert with check (auth.uid() = id);
create policy "update own profile"
  on profiles for update using (auth.uid() = id);

-- puzzles (public)
create table if not exists puzzles (
  id uuid primary key default gen_random_uuid(),
  kind text not null, -- 'riddle'|'logic'|'wordplay'
  difficulty text not null, -- 'easy'|'medium'|'hard'
  content jsonb not null,   -- { "text": "...", "hints": ["..",".."] }
  answers jsonb not null,   -- ["shadow","a shadow"]
  source text,
  created_at timestamptz default now()
);
alter table puzzles enable row level security;
create policy "public read puzzles"
  on puzzles for select using (true);

-- attempts (requires login)
create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  puzzle_id uuid references puzzles on delete cascade,
  status text not null, -- 'correct'|'incorrect'|'revealed'
  time_ms int,
  created_at timestamptz default now()
);
alter table attempts enable row level security;
create policy "insert own attempts"
  on attempts for insert with check (auth.uid() = user_id);
create policy "read own attempts"
  on attempts for select using (auth.uid() = user_id);

-- leaderboard view (public aggregates)
create or replace view leaderboard as
select p.id as puzzle_id,
       count(*) filter (where status='correct') as solves,
       percentile_disc(0.5) within group (order by time_ms) as median_ms
from attempts a
join puzzles p on p.id = a.puzzle_id
group by p.id;

-- Allow anon read of leaderboard
grant usage on schema public to anon;
grant select on leaderboard to anon;
