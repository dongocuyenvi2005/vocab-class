-- Bandwing IELTS: Writing module. Run once in existing Supabase project.
-- Independent of ev_decks/ev_words/ev_sessions. Uses existing ev_admins.
begin;
create table if not exists public.bw_writing_assignments (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(btrim(title)) between 1 and 160),
 task smallint not null check(task in (1,2)),
 prompt text not null check(char_length(btrim(prompt)) between 1 and 15000),
 image_data text not null default '' check(char_length(image_data)<=650000 and (image_data='' or image_data like 'data:image/jpeg;base64,%')),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.bw_writing_students (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(btrim(name)) between 2 and 100),
 token_hash bytea not null unique,
 created_at timestamptz not null default now()
);
create table if not exists public.bw_writing_submissions (
 id uuid primary key default gen_random_uuid(),
 assignment_id uuid not null references public.bw_writing_assignments(id) on delete restrict,
 student_id uuid not null references public.bw_writing_students(id) on delete restrict,
 student_name text not null,
 version integer not null check(version between 1 and 100),
 essay text not null check(char_length(btrim(essay)) between 1 and 30000),
 submitted_at timestamptz not null default now(),
 returned_at timestamptz,
 ta numeric(2,1), cc numeric(2,1), lr numeric(2,1), gra numeric(2,1), overall numeric(2,1),
 feedback text not null default '' check(char_length(feedback)<=20000),
 annotations jsonb not null default '[]'::jsonb check(jsonb_typeof(annotations)='array'),
 rewrite_required boolean not null default false,
 graded_by uuid references auth.users(id) on delete set null,
 unique(assignment_id,student_id,version),
 check((returned_at is null and ta is null and cc is null and lr is null and gra is null and overall is null and not rewrite_required) or
 (returned_at is not null and ta is not null and cc is not null and lr is not null and gra is not null and overall is not null)),
 check(ta between 0 and 9 and cc between 0 and 9 and lr between 0 and 9 and gra between 0 and 9 and overall between 0 and 9)
);
create index if not exists bw_writing_submissions_assignment on public.bw_writing_submissions(assignment_id,submitted_at desc);
create index if not exists bw_writing_submissions_student on public.bw_writing_submissions(student_id,assignment_id,version desc);
alter table public.bw_writing_assignments enable row level security;
alter table public.bw_writing_students enable row level security;
alter table public.bw_writing_submissions enable row level security;
revoke all on public.bw_writing_assignments,public.bw_writing_students,public.bw_writing_submissions from public,anon,authenticated;
grant select on public.bw_writing_assignments to anon,authenticated;
grant insert,update(published) on public.bw_writing_assignments to authenticated;
grant select on public.bw_writing_submissions to authenticated;
drop policy if exists bw_writing_public_assignments on public.bw_writing_assignments;
create policy bw_writing_public_assignments on public.bw_writing_assignments for select to anon,authenticated using(published);
drop policy if exists bw_writing_teacher_assignments on public.bw_writing_assignments;
create policy bw_writing_teacher_assignments on public.bw_writing_assignments for all to authenticated
 using(exists(select 1 from public.ev_admins where user_id=(select auth.uid())))
 with check(exists(select 1 from public.ev_admins where user_id=(select auth.uid())));
drop policy if exists bw_writing_teacher_submissions on public.bw_writing_submissions;
create policy bw_writing_teacher_submissions on public.bw_writing_submissions for select to authenticated
 using(exists(select 1 from public.ev_admins where user_id=(select auth.uid())));

-- A learner has a private random 128-bit recovery code, stored only as a hash server-side.
create or replace function public.bw_writing_register(p_name text,p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; n text:=btrim(regexp_replace(coalesce(p_name,''),'\s+',' ','g'));
begin
 if char_length(n) not between 2 and 100 or coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Tên hoặc mã cá nhân không hợp lệ.'; end if;
 insert into public.bw_writing_students(name,token_hash) values(n,sha256(convert_to(p_code,'UTF8')))
 on conflict(token_hash) do nothing;
 select * into s from public.bw_writing_students where token_hash=sha256(convert_to(p_code,'UTF8'));
 if s.name<>n then raise exception 'Mã đã tồn tại.'; end if;
 return jsonb_build_object('id',s.id,'name',s.name);
end;$$;
create or replace function public.bw_writing_identity(p_code text)
returns public.bw_writing_students language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 if coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Mã cá nhân không hợp lệ.'; end if;
 select * into s from public.bw_writing_students where token_hash=sha256(convert_to(p_code,'UTF8'));
 if not found then raise exception 'Không tìm thấy mã cá nhân.'; end if;
 return s;
end;$$;
create or replace function public.bw_writing_home(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 return jsonb_build_object('id',s.id,'name',s.name,
 'assignments',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'task',a.task,'published',a.published,'created_at',a.created_at) order by a.created_at desc)
 from public.bw_writing_assignments a where a.published or exists(select 1 from public.bw_writing_submissions b where b.assignment_id=a.id and b.student_id=s.id)),'[]'::jsonb),
 'submissions',coalesce((select jsonb_agg(to_jsonb(b)-'graded_by' order by b.version desc) from public.bw_writing_submissions b where b.student_id=s.id),'[]'::jsonb));
end;$$;
create or replace function public.bw_writing_prompt(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_writing_assignments%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select * into a from public.bw_writing_assignments where id=p_assignment and (published or exists(select 1 from public.bw_writing_submissions b where b.assignment_id=p_assignment and b.student_id=s.id));
 if not found then raise exception 'Đề không còn mở.'; end if;
 return to_jsonb(a);
end;$$;
create or replace function public.bw_writing_submit(p_code text,p_assignment uuid,p_version integer,p_essay text)
returns uuid language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_writing_assignments%rowtype; lastrow public.bw_writing_submissions%rowtype; sid uuid;
begin
 s:=public.bw_writing_identity(p_code);
 perform 1 from public.bw_writing_students where id=s.id for update;
 select * into a from public.bw_writing_assignments where id=p_assignment;
 if not found then raise exception 'Không tìm thấy đề.'; end if;
 if coalesce(char_length(btrim(p_essay)),0) not between 1 and 30000 then raise exception 'Bài viết phải có nội dung và tối đa 30.000 ký tự.'; end if;
 select * into lastrow from public.bw_writing_submissions where assignment_id=a.id and student_id=s.id order by version desc limit 1;
 if found then
   if lastrow.version=p_version and lastrow.essay=p_essay then return lastrow.id; end if;
   if lastrow.returned_at is null or not lastrow.rewrite_required or p_version<>lastrow.version+1 then raise exception 'Lượt nộp này chưa được mở. Tải lại danh sách bài.'; end if;
   if regexp_replace(btrim(lastrow.essay),'\s+',' ','g')=regexp_replace(btrim(p_essay),'\s+',' ','g') then raise exception 'Bản viết lại phải có thay đổi so với bài trước.'; end if;
 else
   if not a.published or p_version<>1 then raise exception 'Đề chưa mở hoặc lượt nộp không hợp lệ.'; end if;
 end if;
 insert into public.bw_writing_submissions(assignment_id,student_id,student_name,version,essay)
 values(a.id,s.id,s.name,p_version,p_essay) returning id into sid;
 return sid;
end;$$;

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
 rewrite_required=(s.version=1 or p_rewrite),graded_by=(select auth.uid()) where id=s.id;
 return v;
end;$$;
revoke all on function public.bw_writing_identity(text) from public,anon,authenticated;
revoke all on function public.bw_writing_register(text,text),public.bw_writing_home(text),public.bw_writing_prompt(text,uuid),public.bw_writing_submit(text,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.bw_writing_register(text,text),public.bw_writing_home(text),public.bw_writing_prompt(text,uuid),public.bw_writing_submit(text,uuid,integer,text) to anon,authenticated;
revoke all on function public.bw_writing_return(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.bw_writing_return(uuid,numeric,numeric,numeric,numeric,text,jsonb,boolean) to authenticated;
commit;
