create extension if not exists pgcrypto;
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);
create table if not exists login_tokens (
  token_hash text primary key,
  email text not null,
  return_to text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists login_tokens_email_idx on login_tokens(email, created_at desc);
create table if not exists sessions (
  id_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  user_agent text
);
create index if not exists sessions_user_idx on sessions(user_id);
create table if not exists progress_events (
  id bigserial primary key,
  user_id uuid not null references users(id) on delete cascade,
  site text not null check (site in ('cantus','polyphony','etude')),
  kind text not null,
  piece text not null,
  piece_title text,
  segment text,
  score real,
  mastered boolean not null default false,
  meta jsonb,
  client_id text,
  created_at timestamptz not null default now()
);
create index if not exists progress_user_time_idx on progress_events(user_id, created_at desc);
create unique index if not exists progress_client_id_uq on progress_events(user_id, client_id) where client_id is not null;
create table if not exists badges (
  user_id uuid not null references users(id) on delete cascade,
  badge text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge)
);
