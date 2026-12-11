-- Permanently delete one student and their own linked learning history.
-- Installing this function does NOT delete any existing student.
begin;
create or replace function public.bw_class_delete_student(p_class uuid,p_roster uuid)
returns void
language plpgsql security definer set search_path='' as $$
declare r public.bw_class_roster%rowtype;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then
   raise exception 'Chỉ giáo viên được xóa học sinh.' using errcode='42501';
 end if;
 select * into r from public.bw_class_roster where id=p_roster and class_id=p_class for update;
 if not found then raise exception 'Không tìm thấy học sinh trong lớp này.'; end if;
 perform 1 from public.bw_writing_students where roster_id=r.id for update;
 delete from public.bw_writing_submissions
 where roster_id=r.id or student_id in (select id from public.bw_writing_students where roster_id=r.id);
 delete from public.ev_sessions where roster_id=r.id;
 delete from public.bw_writing_students where roster_id=r.id;
 delete from public.bw_class_roster where id=r.id and class_id=p_class;
end;$$;
revoke all on function public.bw_class_delete_student(uuid,uuid) from public,anon,authenticated;
grant execute on function public.bw_class_delete_student(uuid,uuid) to authenticated;
commit;
