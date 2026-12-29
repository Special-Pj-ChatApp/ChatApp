alter table public.profiles enable row level security;
alter table public.match_sessions enable row level security;
alter table public.match_queue enable row level security;
alter table public.reveal_states enable row level security;
alter table public.session_messages enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

-- profiles: authenticated users can read profiles; edit only own
create policy "profiles_select_auth" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- match_sessions: only user_a_id or user_b_id
create policy "sessions_select_participant" on public.match_sessions
  for select to authenticated using (auth.uid() in (user_a_id, user_b_id));
create policy "sessions_update_participant" on public.match_sessions
  for update to authenticated using (auth.uid() in (user_a_id, user_b_id));

-- match_queue: only own row
create policy "queue_select_own" on public.match_queue
  for select to authenticated using (auth.uid() = user_id);
create policy "queue_delete_own" on public.match_queue
  for delete to authenticated using (auth.uid() = user_id);

-- reveal_states: only participants of the linked match_session
create policy "reveal_select_participant" on public.reveal_states
  for select to authenticated using (
    exists (
      select 1 from public.match_sessions s
      where s.id = session_id and auth.uid() in (s.user_a_id, s.user_b_id)
    )
  );
create policy "reveal_update_participant" on public.reveal_states
  for update to authenticated using (
    exists (
      select 1 from public.match_sessions s
      where s.id = session_id and auth.uid() in (s.user_a_id, s.user_b_id)
    )
  );

-- session_messages: only participants can read/insert
create policy "messages_select_participant" on public.session_messages
  for select to authenticated using (
    exists (
      select 1 from public.match_sessions s
      where s.id = session_id and auth.uid() in (s.user_a_id, s.user_b_id)
    )
  );
create policy "messages_insert_participant" on public.session_messages
  for insert to authenticated with check (
    sender_id = auth.uid() and exists (
      select 1 from public.match_sessions s
      where s.id = session_id and auth.uid() in (s.user_a_id, s.user_b_id)
    )
  );

-- reports & blocks: users manage only records they create
create policy "reports_insert_own" on public.reports
  for insert to authenticated with check (auth.uid() = reporter_id);
create policy "blocks_own" on public.blocks
  for all to authenticated using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);