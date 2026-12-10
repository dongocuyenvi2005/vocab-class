-- Run once in the existing Supabase SQL Editor.
begin;
create or replace function public.ev_delete_deck(p_deck uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.ev_admins where user_id = (select auth.uid())
  ) then
    raise exception 'Chỉ giáo viên mới có quyền xóa bộ từ.' using errcode='42501';
  end if;
  perform 1 from public.ev_decks where id = p_deck for update;
  if not found then
    raise exception 'Không tìm thấy bộ từ.';
  end if;
  delete from public.ev_sessions where deck_id = p_deck;
  delete from public.ev_decks where id = p_deck;
end;
$$;
revoke all on function public.ev_delete_deck(uuid) from public, anon, authenticated;
grant execute on function public.ev_delete_deck(uuid) to authenticated;
commit;
