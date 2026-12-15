-- Optional Writing deadline, shared by all classes assigned the same prompt.
-- Existing assignments have no deadline. Late first submissions remain allowed.
-- Run after classroom-setup.sql. Existing class authorization is preserved.
begin;
alter table public.bw_writing_assignments add column if not exists deadline_at timestamptz;
grant update (deadline_at) on public.bw_writing_assignments to authenticated;

create or replace function public.bw_writing_home(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 return jsonb_build_object('id',s.id,'name',s.name,
 'assignments',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'task',a.task,'published',a.published,'created_at',a.created_at,'deadline_at',a.deadline_at) order by a.created_at desc)
 from public.bw_writing_assignments a where (a.published and public.bw_class_writing_allowed(s.roster_id,a.id)) or exists(select 1 from public.bw_writing_submissions b where b.assignment_id=a.id and b.student_id=s.id)),'[]'::jsonb),
 'submissions',coalesce((select jsonb_agg(to_jsonb(b)-'graded_by' order by b.version desc) from public.bw_writing_submissions b where b.student_id=s.id),'[]'::jsonb));
end;$$;

revoke all on function public.bw_writing_home(text) from public,anon,authenticated;
grant execute on function public.bw_writing_home(text) to anon,authenticated;
commit;
