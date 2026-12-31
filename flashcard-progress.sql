-- One cumulative snapshot per learner/deck/attempt. Retrying a request does not
-- create another attempt or increment any counters.
create table if not exists public.bw_flashcard_progress (
  class_id uuid not null references public.bw_classes(id) on delete cascade,
  roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
  deck_id uuid not null references public.ev_decks(id) on delete cascade,
  attempt_id uuid not null,
  local_attempt boolean not null,
  cards_seen integer not null check (cards_seen >= 0),
  cards_total integer not null check (cards_total between 1 and 100000 and cards_seen <= cards_total),
  study_seconds integer not null check (study_seconds >= 0),
  offline_seconds integer not null check (offline_seconds >= 0 and offline_seconds <= study_seconds),
  started_at timestamptz not null,
  synced_at timestamptz not null default now(),
  primary key (class_id, roster_id, deck_id, attempt_id)
);
create index if not exists bw_flashcard_progress_class_deck_idx on public.bw_flashcard_progress(class_id,deck_id);
create index if not exists bw_flashcard_progress_roster_idx on public.bw_flashcard_progress(roster_id);
create index if not exists bw_flashcard_progress_deck_idx on public.bw_flashcard_progress(deck_id);
alter table public.bw_flashcard_progress enable row level security;
revoke all on table public.bw_flashcard_progress from public,anon,authenticated;
grant select on table public.bw_flashcard_progress to authenticated;
create policy bw_flashcard_progress_teacher_read on public.bw_flashcard_progress
  for select to authenticated
  using (exists(select 1 from public.ev_admins a where a.user_id=(select auth.uid())));

-- Students authenticate with the existing Bandwing device code, not a client
-- supplied roster/class identity. Only active, published, assigned decks can
-- receive progress. Official quiz sessions and scores are never modified.
create or replace function public.bw_flashcard_sync(p_code text,p_entries jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; r public.bw_class_roster%rowtype;
  item record; accepted jsonb:='[]'::jsonb; v_seconds integer; v_offline integer;
begin
  s:=public.bw_writing_identity(p_code);
  select * into r from public.bw_class_roster where id=s.roster_id and active;
  if not found or not exists(select 1 from public.bw_classes c where c.id=r.class_id and c.active) then
    raise exception 'Hồ sơ không còn hoạt động.' using errcode='42501';
  end if;
  if jsonb_typeof(p_entries) is distinct from 'array' or jsonb_array_length(p_entries)>50 then
    raise exception 'Dữ liệu tiến độ không hợp lệ.';
  end if;
  for item in select * from jsonb_to_recordset(p_entries) as x(
    attempt_id uuid,deck_id uuid,local_attempt boolean,cards_seen integer,cards_total integer,
    study_seconds integer,offline_seconds integer,started_at timestamptz
  ) loop
    if item.attempt_id is null or item.deck_id is null or item.local_attempt is null
      or item.cards_seen is null or item.cards_total is null or item.cards_total not between 1 and 100000
      or item.cards_seen not between 0 and item.cards_total
      or item.study_seconds is null or item.offline_seconds is null
      or item.study_seconds<0 or item.offline_seconds not between 0 and item.study_seconds
      or item.started_at is null then
      continue;
    end if;
    -- A removed assignment cannot reappear through an offline device.
    if exists(select 1 from public.bw_class_vocab v join public.ev_decks d on d.id=v.deck_id
      where v.class_id=r.class_id and d.id=item.deck_id and d.published)
      and (item.local_attempt or exists(select 1 from public.ev_sessions e
        where e.id=item.attempt_id and e.class_id=r.class_id and e.roster_id=r.id and e.deck_id=item.deck_id)) then
      v_seconds:=least(item.study_seconds, greatest(0,least(2147483647,extract(epoch from now()-least(item.started_at,now()))+5))::integer);
      v_offline:=least(item.offline_seconds,v_seconds);
      insert into public.bw_flashcard_progress as old
        (class_id,roster_id,deck_id,attempt_id,local_attempt,cards_seen,cards_total,study_seconds,offline_seconds,started_at)
      values(r.class_id,r.id,item.deck_id,item.attempt_id,item.local_attempt,item.cards_seen,item.cards_total,
        v_seconds,v_offline,least(item.started_at,now()))
      on conflict(class_id,roster_id,deck_id,attempt_id) do update set
        cards_seen=greatest(old.cards_seen,excluded.cards_seen),
        study_seconds=greatest(old.study_seconds,excluded.study_seconds),
        offline_seconds=greatest(old.offline_seconds,excluded.offline_seconds),
        synced_at=now()
      where old.local_attempt=excluded.local_attempt and old.cards_total=excluded.cards_total
        and (old.cards_seen<excluded.cards_seen or old.study_seconds<excluded.study_seconds or old.offline_seconds<excluded.offline_seconds);
    end if;
    -- Acknowledge processed or no-longer-authorised records without exposing data.
    accepted:=accepted||jsonb_build_array(item.attempt_id::text);
  end loop;
  return accepted;
end;$$;
revoke all on function public.bw_flashcard_sync(text,jsonb) from public,anon,authenticated;
grant execute on function public.bw_flashcard_sync(text,jsonb) to anon,authenticated;
