-- Name-only classroom login. No existing submissions, grades or student IDs are removed.
-- Run after classroom-setup.sql. Names and class membership are not authentication.
begin;
create table if not exists public.bw_student_devices (
 token_hash bytea primary key,
 student_id uuid not null references public.bw_writing_students(id) on delete cascade,
 created_at timestamptz not null default now()
);
create index if not exists bw_student_devices_student on public.bw_student_devices(student_id);
alter table public.bw_student_devices enable row level security;
revoke all on public.bw_student_devices from public,anon,authenticated;
create or replace function public.bw_writing_identity(p_code text)
returns public.bw_writing_students language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; h bytea;
begin
 if coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Mã cá nhân không hợp lệ.'; end if;
 h:=sha256(convert_to(p_code,'UTF8'));
 select * into s from public.bw_writing_students where token_hash=h;
 if not found then
  select st.* into s from public.bw_student_devices d join public.bw_writing_students st on st.id=d.student_id where d.token_hash=h;
  if not found then raise exception 'Không tìm thấy mã cá nhân.'; end if;
 end if;
 return s;
end;$$;
create or replace function public.bw_class_claim(p_class uuid,p_name text,p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.bw_class_roster%rowtype; s public.bw_writing_students%rowtype; old_s public.bw_writing_students%rowtype; h bytea;
 n text:=btrim(regexp_replace(coalesce(p_name,''),'\s+',' ','g'));
begin
 if coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Phiên đăng nhập không hợp lệ.'; end if;
 h:=sha256(convert_to(p_code,'UTF8'));
 select rr.* into r from public.bw_class_roster rr join public.bw_classes c on c.id=rr.class_id
 where c.id=p_class and c.active and rr.active and lower(btrim(rr.name))=lower(n) for update of rr;
 if not found then raise exception 'Tên chưa khớp danh sách lớp. Kiểm tra chính tả hoặc hỏi giáo viên.'; end if;
 select * into s from public.bw_writing_students where roster_id=r.id for update;
 select * into old_s from public.bw_writing_students where token_hash=h;
 if not found then
  select st.* into old_s from public.bw_student_devices d join public.bw_writing_students st on st.id=d.student_id where d.token_hash=h;
 end if;
 if s.id is null then
  if old_s.id is not null then
   if old_s.roster_id is not null or lower(btrim(old_s.name))<>lower(n) then
    raise exception 'Phiên này thuộc học sinh khác. Hãy đổi học sinh.';
   end if;
   update public.bw_writing_students set roster_id=r.id,name=r.name where id=old_s.id and roster_id is null returning * into s;
   if not found then raise exception 'Hồ sơ cũ đã được liên kết. Hãy đăng nhập lại.'; end if;
  else
   insert into public.bw_writing_students(name,token_hash,roster_id) values(r.name,h,r.id) returning * into s;
  end if;
 elsif old_s.id is not null and old_s.id<>s.id then
  raise exception 'Phiên này thuộc học sinh khác. Hãy đổi học sinh.';
 end if;
 if s.token_hash<>h then
  insert into public.bw_student_devices(token_hash,student_id) values(h,s.id) on conflict(token_hash) do nothing;
  if not exists(select 1 from public.bw_student_devices where token_hash=h and student_id=s.id) then raise exception 'Phiên đăng nhập trùng. Hãy thử lại.'; end if;
 end if;
 return public.bw_class_profile(p_code);
end;$$;
revoke all on function public.bw_writing_identity(text) from public,anon,authenticated;
revoke all on function public.bw_class_claim(uuid,text,text) from public,anon,authenticated;
grant execute on function public.bw_class_claim(uuid,text,text) to anon,authenticated;
revoke all on function public.bw_class_reset(uuid,text) from public,anon,authenticated;
commit;
