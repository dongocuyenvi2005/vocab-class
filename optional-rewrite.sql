-- Allow teachers to decide whether a rewrite is required, even on the first submission.
-- Existing submissions and grades are unchanged.
begin;
create or replace function public.bw_writing_return(p_submission uuid,p_ta numeric,p_cc numeric,p_lr numeric,p_gra numeric,p_feedback text,p_annotations jsonb,p_rewrite boolean)
returns numeric language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_submissions%rowtype; v numeric; item jsonb; last_end integer:=0; st integer; en integer;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên có quyền trả bài.' using errcode='42501'; end if;
 select * into s from public.bw_writing_submissions where id=p_submission for update;
 if not found or s.returned_at is not null then raise exception 'Bài không tồn tại hoặc đã được trả.'; end if;
 if p_ta is null or p_cc is null or p_lr is null or p_gra is null or p_rewrite is null then raise exception 'Nhập đủ bốn tiêu chí.'; end if;
 foreach v in array array[p_ta,p_cc,p_lr,p_gra] loop
  if v<0 or v>9 or v*2<>trunc(v*2) then raise exception 'Điểm từ 0 đến 9, bước 0,5.'; end if;
 end loop;
 if p_annotations is null or jsonb_typeof(p_annotations)<>'array' then raise exception 'Nhận xét không hợp lệ.'; end if;
 if jsonb_array_length(p_annotations)>250 or octet_length(p_annotations::text)>200000 or char_length(coalesce(p_feedback,''))>20000 then raise exception 'Nhận xét quá dài.'; end if;
 for item in select value from jsonb_array_elements(p_annotations) order by (value->>'start')::int loop
  st:=(item->>'start')::int; en:=(item->>'end')::int;
  if st is null or en is null or st<last_end or en<=st or en>2*char_length(s.essay) or coalesce(item->>'type','') not in ('replace','delete','highlight','underline','comment','bold','italic') then raise exception 'Vùng sửa không hợp lệ hoặc chồng lấn.'; end if;
  last_end:=en;
 end loop;
 v:=round((p_ta+p_cc+p_lr+p_gra)/2)/2;
 update public.bw_writing_submissions set ta=p_ta,cc=p_cc,lr=p_lr,gra=p_gra,overall=v,
 feedback=coalesce(p_feedback,''),annotations=p_annotations,returned_at=now(),
 rewrite_required=p_rewrite,graded_by=(select auth.uid()) where id=s.id;
 return v;
end;$$;
revoke all on function public.bw_writing_return(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.bw_writing_return(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean) to authenticated;
commit;
