-- Install after the class, practice and course tables. Installation changes no class data.
create schema if not exists bw_class_private;
revoke all on schema bw_class_private from public, anon, authenticated;
grant usage on schema bw_class_private to authenticated;

-- Teachers cannot delete directly from the protected roster and submission tables.
-- Restrict the elevated operation to one verified class, in a single transaction.
create or replace function bw_class_private.delete_class(p_class uuid, p_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  current_name text;
  roster_ids uuid[];
  student_ids uuid[];
  practice_ids uuid[];
begin
  if not exists (select 1 from public.ev_admins where user_id = (select auth.uid())) then
    raise exception 'Chỉ giáo viên mới được xóa lớp.' using errcode = '42501';
  end if;
  select name into current_name from public.bw_classes where id = p_class for update;
  if not found or current_name is distinct from p_name or btrim(p_name) = '' then
    raise exception 'Lớp đã đổi tên hoặc không còn tồn tại. Hãy tải lại danh sách lớp.';
  end if;

  -- Lock the parents of new claims, submissions and attempts before checking their links.
  roster_ids := array(select id from public.bw_class_roster where class_id = p_class order by id for update);
  student_ids := array(select id from public.bw_writing_students where roster_id = any(roster_ids) order by id for update);
  practice_ids := array(select id from public.bw_practice_assignments where class_id = p_class order by id for update);

  -- These results cascade from either parent. Refuse inconsistent links across classes.
  if exists (
    select 1 from (
      select assignment_id, roster_id from public.bw_practice_attempts
      union all select assignment_id, roster_id from public.bw_practice_section_attempts
      union all select assignment_id, roster_id from public.bw_lis_progress
      union all select assignment_id, roster_id from public.bw_lis_attempt_history
      union all select assignment_id, roster_id from bw_material.cam_progress
      union all select assignment_id, roster_id from bw_material.cam_runs
    ) results where (assignment_id = any(practice_ids)) <> (roster_id = any(roster_ids))
  ) then
    raise exception 'Có bài làm liên kết với lớp khác. Chưa xóa lớp nào.';
  end if;

  -- A legacy result may lack a class or roster ID. Its other links must agree.
  -- Any conflicting link is left in place so RESTRICT rolls the operation back.
  delete from public.bw_writing_submissions s
    where (s.class_id = p_class or s.roster_id = any(roster_ids) or s.student_id = any(student_ids))
      and (s.class_id is null or s.class_id = p_class)
      and (s.roster_id is null or s.roster_id = any(roster_ids))
      and (s.student_id = any(student_ids) or exists (
        select 1 from public.bw_writing_students w where w.id = s.student_id and w.roster_id is null
      ));
  delete from public.ev_sessions
    where (class_id = p_class or roster_id = any(roster_ids))
      and (class_id is null or class_id = p_class)
      and (roster_id is null or roster_id = any(roster_ids));
  delete from public.bw_writing_students where id = any(student_ids);
  delete from public.bw_practice_assignments where class_id = p_class;
  delete from public.bw_class_roster where class_id = p_class;
  -- Only class links cascade here. Shared decks, prompts and unit assets stay intact.
  delete from public.bw_classes where id = p_class and name = p_name;
  if not found then raise exception 'Không thể xóa lớp. Hãy tải lại danh sách lớp.'; end if;
  return true;
exception when foreign_key_violation then
  raise exception 'Dữ liệu lớp còn liên kết khác. Thao tác xóa đã được hủy.';
end;
$$;
revoke all on function bw_class_private.delete_class(uuid,text) from public, anon, authenticated;
grant execute on function bw_class_private.delete_class(uuid,text) to authenticated;

create or replace function public.bw_class_delete(p_class uuid, p_name text)
returns boolean language sql security invoker set search_path = '' as $$
  select bw_class_private.delete_class(p_class, p_name);
$$;
revoke all on function public.bw_class_delete(uuid,text) from public, anon, authenticated;
grant execute on function public.bw_class_delete(uuid,text) to authenticated;
notify pgrst, 'reload schema';
