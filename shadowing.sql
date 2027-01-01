-- HeForShe and Make Your Bed. Run as a single migration.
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
  -- The sample for the last passed turn must have played. Earlier releases
  -- required a whole section, so all previous checkpoints remain valid.
  select heard between 0 and 684.12 and turns between 0 and 146
    and turns=trunc(turns) and tries between turns and 1000000
    and (tries=0 or heard >= (array[
      5.92,9.92,14.48,19.11,23.55,28.33,30.45,33.16,36.22,42.77,46.04,48.27,
      50.69,55.16,61.1,65.02,72.27,76.91,84.61,90.52,96.55,101.16,103.32,109.54,
      115.66,118.24,125.03,129.79,132.96,136.64,140.15,148.1,154.39,157.82,165.03,168.13,
      175.25,179.03,184.8,191.45,207.55,211.57,216.06,219.32,224.45,228.34,232.73,237.21,
      240.17,245.59,248.25,252.06,257.1,262.5,267.81,270.79,276.06,278.57,281.01,285.68,
      288.36,291.09,295.65,300.24,305.75,311.73,319.67,326.3,330.04,336.38,340.69,343.68,
      347.43,354.18,358.26,374.23,380.54,383.56,388.13,392.22,394.2,400.61,407.23,409.28,
      414.71,419.67,424.96,430.54,436.12,439.42,442.09,446.38,452.28,455.97,458.94,461.72,
      466.34,470.68,475.1,479.16,490.91,494.4,496.54,500.6,503.79,507.41,511.85,517.76,
      521.18,527.23,532.56,536.06,537.92,540.87,545.81,547.96,552.56,557.44,561.28,565.8,
      570.08,575.18,577.87,581.19,584.64,588.47,594.47,598.06,606.09,609.39,612.25,619.33,
      626.83,632.64,637.97,643.85,648.76,652.2,656.67,661.39,664.45,669.34,673.94,677.43,
      681.25,684.12
    ]::numeric[])[greatest(1,turns::integer)]);
$$;
revoke all on function bw_shadowing.heforshe_allowed(numeric,numeric,numeric) from public, anon, authenticated;

-- Share this check between RPC requests and the table. Reject unsupported
-- lessons and inconsistent checkpoints even when clients reconnect offline.
create or replace function bw_shadowing.lesson_allowed(
  lesson_key text, heard numeric, completed boolean, turns numeric, tries numeric
) returns boolean language sql immutable strict set search_path = '' as $$
  select case lesson_key
    when 'heforshe' then
      completed=(heard=684.12) and bw_shadowing.heforshe_allowed(heard,turns,tries)
    when 'mcraven' then
      heard between 0 and limits.duration and completed=(heard=limits.duration)
      and turns between 0 and 100 and turns=trunc(turns)
      and tries between turns and 1000000
      and (tries=0 or coalesce(heard >= (array[
        3.55,6.59,9.85,12.61,17.47,20.17,22.37,25.19,27.39,29.67,
        32.49,35.19,37.79,40.55,45.05,49.03,50.81,54.25,59.79,66.49,
        68.61,74.43,76.13,80.03,84.49,88.59,90.75,93.53,98.15,103.49,
        105.91,111.13,114.09,116.75,121.16,122.91,125.17,130.82,133.66,135.67,
        141.03,145.39,151.49,152.95,157.61,159.33,163.23,166.13,169.62,171.33,
        173.45,175.63,180.51,183.65,188.41,192.15,194.99,198.71,201.91,206.04,
        209.65,214.05,217.33,222.29,224.33,229.43,234.61,237.05,239.21,243.45,
        246.9,250.81,254.43,256.51,260.71,263.79,269.87,273.33,275.89,279.8,
        281.41,284.87,288.89,293.53,295.17,297.13,300.04,303.17,307.31,312.25,
        314.37,316.07,319.01,320.99,323.19,325.59,327.35,332.68,335.65,341.4
      ]::numeric[])[greatest(1,turns::integer)], false))
    else false
  end
  from (values (341.4::numeric)) as limits(duration);
$$;
revoke all on function bw_shadowing.lesson_allowed(text,numeric,boolean,numeric,numeric)
  from public, anon, authenticated;

create table if not exists bw_shadowing.attempts (
  class_id uuid not null references public.bw_classes(id) on delete cascade,
  roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
  lesson text not null,
  attempt integer not null check (attempt between 1 and 1000000),
  played numeric(9,6) not null,
  finished boolean not null,
  passed integer not null,
  tries integer not null check (tries between passed and 1000000),
  synced_at timestamptz not null default now(),
  constraint attempts_lesson_limits check (bw_shadowing.lesson_allowed(lesson,played,finished,passed,tries)),
  primary key (class_id, roster_id, lesson, attempt)
);

-- Upgrade in place, independent of generated CHECK names. Install and
-- validate the combined rule first. Only replace the five exact legacy
-- expressions. A partial or unknown upgrade rolls the entire block back.
do $upgrade$
declare
  rule record;
  replaced integer := 0;
begin
  if exists (select 1 from pg_catalog.pg_constraint
      where conrelid='bw_shadowing.attempts'::regclass and conname='attempts_lesson_limits'
        and contype='c' and convalidated
        and replace(translate(lower(pg_get_expr(conbin,conrelid)), ' ()', ''), '::numeric', '') in
          ('bw_shadowing.lesson_allowedlesson,played,finished,passed,tries',
           'lesson_allowedlesson,played,finished,passed,tries')) then
    return;
  end if;
  alter table bw_shadowing.attempts add constraint attempts_lesson_limits
    check (bw_shadowing.lesson_allowed(lesson,played,finished,passed,tries));
  for rule in
    select conname from pg_catalog.pg_constraint
    where conrelid='bw_shadowing.attempts'::regclass and contype='c' and convalidated
      and replace(translate(lower(pg_get_expr(conbin,conrelid)), ' ()', ''), '::numeric', '') in (
        'lesson=''heforshe''::text', 'played>=0andplayed<=684.12',
        'finished=played=684.12', 'passed>=0andpassed<=146',
        'bw_shadowing.heforshe_allowedplayed,passed,tries',
        'heforshe_allowedplayed,passed,tries', 'finishedortries=0')
  loop
    execute format('alter table bw_shadowing.attempts drop constraint %I', rule.conname);
    replaced:=replaced+1;
  end loop;
  if replaced<>5 then
    raise exception 'Unexpected Shadowing constraints (% of 5)', replaced;
  end if;
end;
$upgrade$;
create index if not exists bw_shadowing_roster_idx on bw_shadowing.attempts(roster_id);
alter table bw_shadowing.attempts enable row level security;
revoke all on table bw_shadowing.attempts from public, anon, authenticated;

create or replace function bw_shadowing.progress_v2(p_code text, p_class uuid, p_lesson text, p_snapshot jsonb)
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
  if p_lesson is null or p_lesson not in ('heforshe','mcraven') then
    raise exception 'Bài Shadowing không hợp lệ.' using errcode='22023';
  end if;
  -- The device code identifies the learner.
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
    where a.class_id=p_class and a.roster_id=roster and a.lesson=p_lesson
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
       or trunc(try_count)<>try_count
       or bw_shadowing.lesson_allowed(p_lesson,listened,complete,done_count,try_count) is not true
       or seq_no>latest.attempt+1 or (seq_no>latest.attempt and not restart_requested) then
      raise exception 'Tiến độ vượt giới hạn bài học.' using errcode='22023';
    end if;
    -- A reconnect can carry many turns at once. A duplicate restart for the
    -- current attempt only merges maxima. Older attempts remain immutable.
    if seq_no>latest.attempt or (seq_no=latest.attempt and
      (trunc(listened,6)>latest.played or done_count>latest.passed or try_count>latest.tries)) then
      insert into bw_shadowing.attempts as saved
        (class_id,roster_id,lesson,attempt,played,finished,passed,tries)
      values (p_class,roster,p_lesson,seq_no::integer,trunc(listened,6),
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
revoke all on function bw_shadowing.progress_v2(text,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function bw_shadowing.progress_v2(text,uuid,text,jsonb) to anon, authenticated;

create or replace function bw_shadowing.report_v2(p_class uuid,p_lesson text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.ev_admins a where a.user_id=(select auth.uid())) then
    raise exception 'Chỉ giáo viên được xem tiến độ lớp.' using errcode='42501';
  end if;
  if p_lesson is null or p_lesson not in ('heforshe','mcraven') then
    raise exception 'Bài Shadowing không hợp lệ.' using errcode='22023';
  end if;
  if not exists(select 1 from public.bw_classes c where c.id=p_class) then
    raise exception 'Không tìm thấy lớp.' using errcode='22023';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'name',r.name,'synced_at',last_run.synced_at,'played',coalesce(last_run.played,0),
      'finished',coalesce(last_run.finished,false),'passed',coalesce(last_run.passed,0),
      'tries',coalesce(last_run.tries,0),'attempt',coalesce(last_run.attempt,1),
      'best',coalesce(last_run.best,0)) order by lower(r.name),r.id),'[]'::jsonb)
    from public.bw_class_roster r
    left join lateral (
      select a.*, max(a.passed) over () as best from bw_shadowing.attempts a
      where a.class_id=r.class_id and a.roster_id=r.id and a.lesson=p_lesson
      order by a.attempt desc limit 1
    ) last_run on true
    where r.class_id=p_class and r.active
  );
end;
$$;
revoke all on function bw_shadowing.report_v2(uuid,text) from public, anon, authenticated;
grant execute on function bw_shadowing.report_v2(uuid,text) to authenticated;

create or replace function public.bw_shadowing_progress_v2(
  p_code text, p_class uuid, p_lesson text, p_snapshot jsonb default null
) returns jsonb language sql security invoker set search_path = '' as $$
  select bw_shadowing.progress_v2(p_code,p_class,p_lesson,p_snapshot);
$$;
revoke all on function public.bw_shadowing_progress_v2(text,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.bw_shadowing_progress_v2(text,uuid,text,jsonb) to anon, authenticated;

create or replace function public.bw_shadowing_report_v2(p_class uuid,p_lesson text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select bw_shadowing.report_v2(p_class,p_lesson);
$$;
revoke all on function public.bw_shadowing_report_v2(uuid,text) from public, anon, authenticated;
grant execute on function public.bw_shadowing_report_v2(uuid,text) to authenticated;

-- Legacy callers always target HeForShe, including queued offline attempts.
create or replace function bw_shadowing.progress(p_code text, p_class uuid, p_snapshot jsonb)
returns jsonb language sql security invoker set search_path = '' as $$
  select bw_shadowing.progress_v2(p_code,p_class,'heforshe',p_snapshot);
$$;
revoke all on function bw_shadowing.progress(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function bw_shadowing.progress(text,uuid,jsonb) to anon, authenticated;

create or replace function bw_shadowing.report(p_class uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select bw_shadowing.report_v2(p_class,'heforshe');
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
