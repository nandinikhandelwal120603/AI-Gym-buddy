-- supabase-schema.sql
-- Run this in Supabase SQL Editor

create table if not exists sessions (
  id               uuid primary key default gen_random_uuid(),
  device_id        text not null,
  started_at       timestamptz not null default now(),
  ended_at         timestamptz,
  exercises        jsonb,
  total_reps       integer default 0,
  duration_seconds integer default 0,
  completed        boolean default false
);

-- Optional: index for device lookups
create index on sessions (device_id);

-- Enable anonymous access (no auth needed for this MVP)
alter table sessions enable row level security;

create policy "anon insert" on sessions
  for insert with check (true);

create policy "anon update own" on sessions
  for update using (true);
