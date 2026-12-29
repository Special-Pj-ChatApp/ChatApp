create or replace function public.find_or_enqueue_match()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_my public.profiles%rowtype;
  v_my_teach text[];
  v_my_learn text[];
  v_best record;
  v_session_id uuid;
  v_room_id text;
  v_matched_skills text[];
begin
  if v_me is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_my from public.profiles where id = v_me;

  -- Extract lowercase skill names from SkillTag[] JSONB
  select coalesce(array_agg(lower(e->>'name')), '{}')
    into v_my_teach from jsonb_array_elements(v_my.teach_skills) e;
  select coalesce(array_agg(lower(e->>'name')), '{}')
    into v_my_learn from jsonb_array_elements(v_my.learn_skills) e;

  -- Mark me as searching in queue
  insert into public.match_queue (user_id, status, enqueued_at, matched_session_id)
  values (v_me, 'searching', now(), null)
  on conflict (user_id) do update
    set status = 'searching', enqueued_at = now(), matched_session_id = null;

  -- Find best unblocked candidate with row lock
  select
    q.user_id as candidate_id,
    p.interests as cand_interests,
    coalesce((select array_agg(lower(e->>'name')) from jsonb_array_elements(p.teach_skills) e), '{}') as cand_teach,
    coalesce((select array_agg(lower(e->>'name')) from jsonb_array_elements(p.learn_skills) e), '{}') as cand_learn,
    (
      -- +1 per shared interest
      coalesce(array_length(array(
        select lower(unnest(v_my.interests)) intersect select lower(unnest(p.interests))
      ), 1), 0)
      -- +2 per skill I teach that they want to learn
      + 2 * coalesce(array_length(array(
        select unnest(v_my_teach) intersect select unnest(
          coalesce((select array_agg(lower(e->>'name')) from jsonb_array_elements(p.learn_skills) e), '{}')
        )
      ), 1), 0)
      -- +2 per skill they teach that I want to learn
      + 2 * coalesce(array_length(array(
        select unnest(v_my_learn) intersect select unnest(
          coalesce((select array_agg(lower(e->>'name')) from jsonb_array_elements(p.teach_skills) e), '{}')
        )
      ), 1), 0)
    ) as score,
    extract(epoch from (now() - q.enqueued_at)) as wait_seconds
  into v_best
  from public.match_queue q
  join public.profiles p on p.id = q.user_id
  where q.status = 'searching'
    and q.user_id <> v_me
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = v_me and b.blocked_user_id = q.user_id)
         or (b.blocker_id = q.user_id and b.blocked_user_id = v_me)
    )
  order by score desc, q.enqueued_at asc
  limit 1
  for update of q skip locked;

  -- Dynamic tolerance widening (3+ immediately, 1+ after 15s, any after 30s)
  if v_best.candidate_id is not null and (
    v_best.score >= 3
    or (v_best.wait_seconds >= 15 and v_best.score >= 1)
    or v_best.wait_seconds >= 30
  ) then
    -- Collect human-readable shared interests & reciprocal skills for MatchSession.matched_skills
    select coalesce(array_agg(distinct item), '{}')
      into v_matched_skills
    from (
      select lower(unnest(v_my.interests)) as item
      intersect
      select lower(unnest(v_best.cand_interests))
      union
      select unnest(v_my_teach) intersect select unnest(v_best.cand_learn)
      union
      select unnest(v_my_learn) intersect select unnest(v_best.cand_teach)
    ) m;

    v_room_id := 'breevu_' || replace(gen_random_uuid()::text, '-', '');

    insert into public.match_sessions (room_id, user_a_id, user_b_id, matched_skills, status)
    values (v_room_id, v_me, v_best.candidate_id, v_matched_skills, 'matched')
    returning id into v_session_id;

    insert into public.reveal_states (session_id, stage, user_a_consent, user_b_consent, unlock_at)
    values (v_session_id, 'blurred', false, false, now() + interval '90 seconds');

    update public.match_queue
    set status = 'matched', matched_session_id = v_session_id
    where user_id in (v_me, v_best.candidate_id);

    return jsonb_build_object(
      'status', 'matched',
      'session_id', v_session_id,
      'room_id', v_room_id,
      'matched_skills', v_matched_skills
    );
  end if;

  return jsonb_build_object('status', 'searching');
end;
$$;