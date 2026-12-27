-- Persist the teacher-editable band-development guidance with the AI draft and returned work.
alter table bw_review.drafts add column if not exists band_upgrade text not null default '';
alter table public.bw_writing_submissions add column if not exists band_upgrade text not null default '';
alter table bw_review.drafts add constraint bw_draft_band_upgrade_length check (char_length(band_upgrade)<=20000);
alter table public.bw_writing_submissions add constraint bw_submission_band_upgrade_length check (char_length(band_upgrade)<=20000);

-- Preserve the original return RPC for older clients. The original operation
-- validates teacher access, the submission, scores and annotations and locks
-- the row; this wrapper saves the new field in the same transaction.
create or replace function public.bw_writing_return_with_upgrade(
 p_submission uuid, p_ta numeric, p_cc numeric, p_lr numeric, p_gra numeric,
 p_feedback text, p_annotations jsonb, p_rewrite boolean, p_band_upgrade text
) returns numeric
language plpgsql security definer set search_path='' as $$
declare v numeric;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then
  raise exception 'Chỉ giáo viên có quyền trả bài.' using errcode='42501';
 end if;
 if char_length(coalesce(p_band_upgrade,''))>20000 then
  raise exception 'Phần nâng cấp band quá dài.';
 end if;
 v:=public.bw_writing_return(p_submission,p_ta,p_cc,p_lr,p_gra,p_feedback,p_annotations,p_rewrite);
 update public.bw_writing_submissions set band_upgrade=coalesce(p_band_upgrade,'') where id=p_submission;
 return v;
end;
$$;
revoke all on function public.bw_writing_return_with_upgrade(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean,text) from public,anon,authenticated;
grant execute on function public.bw_writing_return_with_upgrade(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean,text) to authenticated;
notify pgrst,'reload schema';
