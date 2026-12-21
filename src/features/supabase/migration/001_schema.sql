-- 1. UserProfile -> public.profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  avatar_url text,
  bio text,
  interests text[] not null default '{}',
  teach_skills jsonb not null default '[]'::jsonb,   -- SkillTag[]
  learn_skills jsonb not null default '[]'::jsonb,   -- SkillTag[]
  is_online boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. MatchSession -> public.match_sessions
create table public.match_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id text not null unique,
  user_a_id uuid not null references public.profiles(id) on delete cascade,
  user_b_id uuid not null references public.profiles(id) on delete cascade,
  matched_skills text[] not null default '{}',
  status text not null default 'matched'
    check (status in ('searching', 'matched', 'active', 'ended', 'cancelled')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  check (user_a_id <> user_b_id)
);

-- 3. Internal matchmaking queue (Role 3)
create table public.match_queue (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'searching'
    check (status in ('searching', 'matched', 'cancelled')),
  enqueued_at timestamptz not null default now(),
  matched_session_id uuid references public.match_sessions(id) on delete set null
);

-- 4. RevealState -> public.reveal_states (1-to-1 with match_sessions)
create table public.reveal_states (
  session_id uuid primary key references public.match_sessions(id) on delete cascade,
  stage text not null default 'blurred'
    check (stage in ('blurred', 'requested', 'revealed', 'declined')),
  user_a_consent boolean not null default false,
  user_b_consent boolean not null default false,
  unlock_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 5. In-call text chat messages (Role 2 & 4)
create table public.session_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.match_sessions(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  attachment_path text,
  created_at timestamptz not null default now()
);

-- 6. ReportPayload -> public.reports
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.match_sessions(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null
    check (reason in ('harassment', 'inappropriate_content', 'spam_or_scam', 'underage_user', 'other')),
  description text,
  created_at timestamptz not null default now()
);

-- 7. BlockUserPayload -> public.blocks
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_user_id),
  check (blocker_id <> blocked_user_id)
);

-- Indexes for fast matchmaking & session lookups
create index idx_match_queue_searching on public.match_queue (status, enqueued_at);
create index idx_match_sessions_users on public.match_sessions (user_a_id, user_b_id, status);
create index idx_session_messages_session on public.session_messages (session_id, created_at);