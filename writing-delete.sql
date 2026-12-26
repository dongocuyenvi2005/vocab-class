-- Permanent removal is restricted to unused assignments in at most one class.
-- Removing only the class link continues to use the existing teacher RLS policy.
create schema if not exists bw_writing_private;
revoke all on schema bw_writing_private from public, anon;
grant usage on schema bw_writing_private to authenticated;

create or replace function bw_writing_private.delete_assignment(p_assignment uuid, p_class uuid)
returns uuid
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.ev_admins where user_id = (select auth.uid())) then
    raise exception 'Chỉ giáo viên mới được xóa đề.' using errcode = '42501';
  end if;

  -- The parent lock also serializes foreign-key checks for new links and submissions.
  perform 1 from public.bw_writing_assignments where id = p_assignment for update;
  if not found then
    raise exception 'Đề không còn tồn tại. Hãy làm mới danh sách.';
  end if;
  if p_class is not null and not exists (
    select 1 from public.bw_class_writing where assignment_id = p_assignment and class_id = p_class
  ) then
    raise exception 'Đề đã được gỡ khỏi lớp. Hãy làm mới danh sách.';
  end if;
  -- A null class means the teacher selected an unassigned library item.
  if exists (
    select 1 from public.bw_class_writing
    where assignment_id = p_assignment and class_id is distinct from p_class
  ) then
    raise exception 'Lớp khác đang dùng đề này. Hãy gỡ đề khỏi từng lớp trước.';
  end if;
  if exists (select 1 from public.bw_writing_submissions where assignment_id = p_assignment) then
    raise exception 'Đề đã có bài nộp. Chỉ có thể gỡ đề khỏi lớp.';
  end if;

  delete from public.bw_writing_assignments where id = p_assignment;
  return p_assignment;
end;
$$;
revoke all on function bw_writing_private.delete_assignment(uuid,uuid) from public, anon;
grant execute on function bw_writing_private.delete_assignment(uuid,uuid) to authenticated;

create or replace function public.bw_delete_writing_assignment(p_assignment uuid, p_class uuid)
returns uuid
language sql security invoker set search_path = ''
as $$
  select bw_writing_private.delete_assignment(p_assignment, p_class);
$$;
revoke all on function public.bw_delete_writing_assignment(uuid,uuid) from public, anon;
grant execute on function public.bw_delete_writing_assignment(uuid,uuid) to authenticated;
