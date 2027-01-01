-- HeForShe, 684.12s and 146 practice turns. Run as a single migration.
-- These are cumulative self-practice counters, not a graded assessment.
-- No recordings, transcripts, device codes or names are stored here.
create schema if not exists bw_shadowing;
revoke all on schema bw_shadowing from public, anon, authenticated;
grant usage on schema bw_shadowing to anon, authenticated;

-- played is the furthest point heard across the entire video, including
-- progress from the original uninterrupted listening mode. An attempt can
-- contain many retries, even if the learner hasn't passed the first turn.
create or replace function bw_shadowing.heforshe_allowed(
  heard numeric, turns numeric, tries numeric
) returns boolean language sql immutable strict set search_path = '' as $$
  select case
    when heard < 86     then turns = 0 and tries = 0
    when heard < 176    then turns <= 19
    when heard < 246    then turns <= 37
    when heard < 312    then turns <= 50
    when heard < 431    then turns <= 66
    when heard < 528    then turns <= 88
    when heard < 599    then turns <= 110
    when heard < 684.12 then turns <= 128
    else turns <= 146
  end;
$$;
revoke all on function bw_shadowing.heforshe_allowed(numeric,numeric,numeric) from public, anon, authenticated;

create table if not exists bw_shadowing.attempts (
  class_id uuid not null references public.bw_classes(id) on delete cascade,
  roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
  lesson text not null check (lesson = 'heforshe'),
  attempt integer not null check (attempt between 1 and 1000000),
  played numeric(9,6) not null check (played between 0 and 684.12),
  finished boolean not null check (finished = (played = 684.12)),
  passed integer not null check (passed between 0 and 146),
  tries integer not null check (tries between passed and 1000000),
  synced_at timestamptz not null default now(),
  constraint attempts_segment_limits check (bw_shadowing.heforshe_allowed(played, passed, tries)),
  primary key (class_id, roster_id, lesson, attempt)
);

-- Upgrade in place, independent of the generated name of the old CHECK.
-- Require exactly one known, validated rule. Install its replacement before
-- removing the old restriction, leaving student rows and all other checks intact.
do $upgrade$
declare
  rule_name name;
  rule_expr text;
begin
  select c.conname, replace(translate(lower(pg_get_expr(c.conbin,c.conrelid)), ' ()', ''), '::numeric', '')
    into strict rule_name, rule_expr
    from pg_catalog.pg_constraint c
    where c.conrelid='bw_shadowing.attempts'::regclass and c.contype='c' and c.convalidated
      and (c.conname='attempts_segment_limits' or
        (select array_agg(a.attname::text order by a.attname)
           from pg_catalog.pg_attribute a
           where a.attrelid=c.conrelid and a.attnum=any(c.conkey)) = array['finished','tries']);
  if rule_expr='finishedortries=0' then
    alter table bw_shadowing.attempts add constraint attempts_segment_limits
      check (bw_shadowing.heforshe_allowed(played, passed, tries));
    execute format('alter table bw_shadowing.attempts drop constraint %I',rule_name);
  elsif rule_name<>'attempts_segment_limits' or rule_expr not in (
    'bw_shadowing.heforshe_allowedplayed,passed,tries',
    'heforshe_allowedplayed,passed,tries'
  ) then
    raise exception 'Unexpected Shadowing progress constraint: %',rule_name;
  end if;
end;
$upgrade$;
create index if not exists bw_shadowing_roster_idx on bw_shadowing.attempts(roster_id);
alter table bw_shadowing.attempts enable row level security;
revoke all on table bw_shadowing.attempts from public, anon, authenticated;

create or replace function bw_shadowing.progress(p_code text, p_class uuid, p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  student public.bw_writing_students%rowtype;
  roster uuid;
  latest bw_shadowing.attempts%rowtype;
  seq_no numeric;
  listened numeric;
  complete boolean;
  done_count numeric;
  try_count numeric;
  restart_requested boolean;
begin
  -- The device code, not an ID from local storage, identifies the learner.
  student := public.bw_writing_identity(p_code);
  -- Lock in the same order as class deletion. Serialize attempts per learner.
  perform 1 from public.bw_classes where id=p_class and active for share;
  if not found then
    raise exception 'Lớp chưa mở.' using errcode='42501';
  end if;
  select r.id into roster from public.bw_class_roster r
    where r.id=student.roster_id and r.class_id=p_class and r.active for update;
  if not found then
    raise exception 'Hồ sơ không thuộc lớp đang mở.' using errcode='42501';
  end if;

  select a.* into latest from bw_shadowing.attempts a
    where a.class_id=p_class and a.roster_id=roster and a.lesson='heforshe'
    order by a.attempt desc limit 1;
  if not found then
    latest.attempt:=1; latest.played:=0; latest.finished:=false;
    latest.passed:=0; latest.tries:=0;
  end if;

  if p_snapshot is not null then
    if jsonb_typeof(p_snapshot) <> 'object' or octet_length(p_snapshot::text)>512 then
      raise exception 'Sai định dạng tiến độ.' using errcode='22023';
    end if;
    if p_snapshot - array['attempt','played','finished','passed','tries','restart'] <> '{}'::jsonb
       or jsonb_typeof(p_snapshot->'attempt') is distinct from 'number'
       or jsonb_typeof(p_snapshot->'played') is distinct from 'number'
       or jsonb_typeof(p_snapshot->'finished') is distinct from 'boolean'
       or jsonb_typeof(p_snapshot->'passed') is distinct from 'number'
       or jsonb_typeof(p_snapshot->'tries') is distinct from 'number'
       or (p_snapshot ? 'restart' and jsonb_typeof(p_snapshot->'restart') is distinct from 'boolean') then
      raise exception 'Sai kiểu dữ liệu tiến độ.' using errcode='22023';
    end if;
    seq_no:=(p_snapshot->>'attempt')::numeric;
    listened:=(p_snapshot->>'played')::numeric;
    complete:=(p_snapshot->>'finished')::boolean;
    done_count:=(p_snapshot->>'passed')::numeric;
    try_count:=(p_snapshot->>'tries')::numeric;
    restart_requested:=coalesce((p_snapshot->>'restart')::boolean,false);
    if seq_no not between 1 and 1000000 or trunc(seq_no)<>seq_no
       or listened not between 0 and 684.12 or complete<>(listened=684.12)
       or done_count not between 0 and 146 or trunc(done_count)<>done_count
       or try_count not between done_count and 1000000 or trunc(try_count)<>try_count
       or not bw_shadowing.heforshe_allowed(listened,done_count,try_count)
       or seq_no>latest.attempt+1 or (seq_no>latest.attempt and not restart_requested) then
      raise exception 'Tiến độ vượt giới hạn bài học.' using errcode='22023';
    end if;
    -- A reconnect can carry many turns at once. A duplicate restart for the
    -- current attempt only merges maxima. Older attempts remain immutable.
    if seq_no>latest.attempt or (seq_no=latest.attempt and
      (trunc(listened,6)>latest.played or done_count>latest.passed or try_count>latest.tries)) then
      insert into bw_shadowing.attempts as saved
        (class_id,roster_id,lesson,attempt,played,finished,passed,tries)
      values (p_class,roster,'heforshe',seq_no::integer,trunc(listened,6),
              complete,done_count::integer,try_count::integer)
      on conflict (class_id,roster_id,lesson,attempt) do update set
        played=greatest(saved.played,excluded.played),
        finished=saved.finished or excluded.finished,
        passed=greatest(saved.passed,excluded.passed),
        tries=greatest(saved.tries,excluded.tries), synced_at=now()
      returning * into latest;
    end if;
  end if;
  return jsonb_build_object('attempt',latest.attempt,'played',latest.played,
    'finished',latest.finished,'passed',latest.passed,'tries',latest.tries);
end;
$$;
revoke all on function bw_shadowing.progress(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function bw_shadowing.progress(text,uuid,jsonb) to anon, authenticated;

create or replace function bw_shadowing.report(p_class uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.ev_admins a where a.user_id=(select auth.uid())) then
    raise exception 'Chỉ giáo viên được xem tiến độ lớp.' using errcode='42501';
  end if;
  if not exists(select 1 from public.bw_classes c where c.id=p_class) then
    raise exception 'Không tìm thấy lớp.' using errcode='22023';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'name',r.name,'played',coalesce(last_run.played,0),
      'finished',coalesce(last_run.finished,false),'passed',coalesce(last_run.passed,0),
      'tries',coalesce(last_run.tries,0),'attempt',coalesce(last_run.attempt,1),
      'best',coalesce(last_run.best,0)) order by lower(r.name),r.id),'[]'::jsonb)
    from public.bw_class_roster r
    left join lateral (
      select a.*, max(a.passed) over () as best from bw_shadowing.attempts a
      where a.class_id=r.class_id and a.roster_id=r.id and a.lesson='heforshe'
      order by a.attempt desc limit 1
    ) last_run on true
    where r.class_id=p_class and r.active
  );
end;
$$;
revoke all on function bw_shadowing.report(uuid) from public, anon, authenticated;
grant execute on function bw_shadowing.report(uuid) to authenticated;

create or replace function public.bw_shadowing_progress(
  p_code text, p_class uuid, p_snapshot jsonb default null
) returns jsonb language sql security invoker set search_path = '' as $$
  select bw_shadowing.progress(p_code,p_class,p_snapshot);
$$;
revoke all on function public.bw_shadowing_progress(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.bw_shadowing_progress(text,uuid,jsonb) to anon, authenticated;

create or replace function public.bw_shadowing_report(p_class uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select bw_shadowing.report(p_class);
$$;
revoke all on function public.bw_shadowing_report(uuid) from public, anon, authenticated;
grant execute on function public.bw_shadowing_report(uuid) to authenticated;
