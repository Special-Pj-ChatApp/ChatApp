
create table profiles (

      id uuid primary key references auth.users(id) on delete cascade,
      username text not null unique,
      avatar_url text,
      bio text,
      interests text[] default '{}',
      teach_skills jsonb default '[]',
      learn_skills jsonb default '[]',
      is_online boolean default false ,
      created_at timestamp default now(),
      updated_at timestamp default now()

);

create table match_sessions (

      id uuid primary key default gen_random_uuid(),
      room_id text not null unique,
      user_a_id uuid not null references profiles(id) on delete cascade,
      user_b_id uuid not null references profiles(id) on delete cascade,
      matched_skills text[] default '{}',

      `status` text default 'matched'
      check (`status` in ('searching', 'matched','active','ended','cancelled')),

      started_at timestamp default now(),
      ended_at timestamp,
      check (user_a_id != user_b_id)

);

create table match_queue (

      user_id uuid primary key references profiles(id) on delete cascade,

      `status` text default 'searching'
      check (`status` in ('searching', 'matched', 'cancelled')),

      enqueued_at timestamp default now(),
      matched_session_id uuid references match_sessions(id) on delete set null

);

create table reveal_states (

      session_id uuid primary key references match_sessions(id) on delete cascade,

      stage text default 'blurred'
      check (stage in ('blurred', 'requested', 'revealed', 'declined')),

      user_a_consent boolean default false,
      user_b_consent boolean default false,
      unlock_at timestamp,
      updated_at timestamp default now()

);

create table session_messages (

      id uuid primary key default gen_random_uuid(),
      session_id uuid not null references match_sessions(id) on delete cascade,
      sender_id uuid not null references profiles(id) on delete cascade,
      content text not null,
      attachment_path text,
      created_at timestamp default now()

);


create table reports (
  
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references match_sessions(id) on delete cascade,
  reporter_id uuid not null references profiles(id) on delete cascade,
  reported_user_id uuid not null references profiles(id) on delete cascade,

  reason text not null
    check (reason in ('harassment', 'inappropriate_content', 'spam_or_scam', 'underage_user', 'other')),

  description text,
  created_at timestamp default now()

);


create table blocks (

  blocker_id uuid not null references profiles(id) on delete cascade,
  blocked_user_id uuid not null references profiles(id) on delete cascade,
  reason text,
  created_at timestamp default now(),
  primary key (blocker_id, blocked_user_id),
  check (blocker_id != blocked_user_id)

);


create index idx_match_queue_searching on match_queue (status, enqueued_at);
create index idx_match_sessions_users on match_sessions (user_a_id, user_b_id, status);
create index idx_session_messages_session on session_messages (session_id, created_at);
