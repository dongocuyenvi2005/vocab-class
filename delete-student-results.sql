-- Run once in the existing Supabase SQL Editor.
begin;
create or replace function public.ev_delete_student_results(
  p_deck uuid, p_day date, p_student_key text
)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  affected integer;
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.ev_admins where user_id = (select auth.uid())
  ) then
    raise exception 'Chỉ giáo viên mới có quyền xóa kết quả.' using errcode='42501';
  end if;
  if p_deck is null or p_day is null or p_student_key is null or btrim(p_student_key) = '' then
    raise exception 'Thiếu thông tin kết quả cần xóa.';
  end if;
  delete from public.ev_sessions
    where deck_id = p_deck and study_date = p_day and student_key = p_student_key;
  get diagnostics affected = row_count;
  return affected;
end;
$$;
revoke all on function public.ev_delete_student_results(uuid,date,text) from public,anon,authenticated;
grant execute on function public.ev_delete_student_results(uuid,date,text) to authenticated;
commit;
