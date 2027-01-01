-- Writing return notifications. A return is already atomic in bw_writing_return;
-- derive notifications only from returned_at, never from private grading drafts.
-- Read receipts are private, per student and return timestamp (also permits re-return).
begin;
create schema if not exists bw_notice;
revoke all on schema bw_notice from public, anon, authenticated;
create table if not exists bw_notice.writing_reads (
 submission_id uuid primary key references public.bw_writing_submissions(id) on delete cascade,
 returned_at timestamptz not null,
 read_at timestamptz not null default now()
);
alter table bw_notice.writing_reads enable row level security;
revoke all on bw_notice.writing_reads from public, anon, authenticated;

create or replace function public.bw_student_notifications(
 p_code text,
 p_read uuid default null,
 p_returned_at timestamptz default null,
 p_read_before timestamptz default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; snapshot timestamptz:=statement_timestamp(); result jsonb;
begin
 -- Learner devices use the existing opaque device credential, not auth.uid().
 -- Validate the credential and current class membership on every request.
 s := public.bw_writing_identity(p_code);
 if not exists (
   select 1 from public.bw_class_roster r join public.bw_classes c on c.id=r.class_id
   where r.id=s.roster_id and r.active and c.active
 ) then raise exception 'Lớp chưa hoạt động.' using errcode='42501'; end if;
 if p_read is not null or p_read_before is not null then
  insert into bw_notice.writing_reads(submission_id,returned_at)
   select b.id,b.returned_at
   from public.bw_writing_submissions b
   where b.student_id=s.id and b.returned_at is not null
   and ((p_read is not null and b.id=p_read and b.returned_at=p_returned_at)
        or (p_read is null and p_read_before is not null and b.returned_at<=least(p_read_before,snapshot)))
  on conflict(submission_id) do update set returned_at=excluded.returned_at,read_at=now()
   where bw_notice.writing_reads.returned_at<>excluded.returned_at;
 end if;
 -- No essay, feedback, score or personal details in this feed.
 with notices as (
   select b.id,b.assignment_id,a.title,a.task,b.version,b.returned_at,b.rewrite_required,
    (r.submission_id is not null) as is_read
   from public.bw_writing_submissions b
   join public.bw_writing_assignments a on a.id=b.assignment_id
   left join bw_notice.writing_reads r on r.submission_id=b.id and r.returned_at=b.returned_at
   where b.student_id=s.id and b.returned_at is not null
 ), visible as (
   select * from notices order by is_read,returned_at desc,id desc limit 50
 )
 select jsonb_build_object('snapshot_at',snapshot,
   'unread',(select count(*) from notices where not is_read),
   'total',(select count(*) from notices),
   'items',coalesce((select jsonb_agg(to_jsonb(v) order by v.is_read,v.returned_at desc,v.id desc) from visible v),'[]'::jsonb))
 into result;
 return result;
end;
$$;
revoke all on function public.bw_student_notifications(text,uuid,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.bw_student_notifications(text,uuid,timestamptz,timestamptz) to anon,authenticated;
commit;
