-- Run AFTER writing-setup.sql and prior Vocab migrations. No old rows are deleted.
begin;
create table if not exists public.bw_classes(
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(btrim(name)) between 1 and 100),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create unique index if not exists bw_classes_name on public.bw_classes(lower(btrim(name)));
create table if not exists public.bw_class_roster(
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.bw_classes(id) on delete restrict,
 name text not null check(char_length(btrim(name)) between 2 and 100),
 active boolean not null default true
);
create unique index if not exists bw_roster_name on public.bw_class_roster(class_id,lower(btrim(name)));
create table if not exists public.bw_class_vocab(
 class_id uuid references public.bw_classes(id) on delete cascade,
 deck_id uuid references public.ev_decks(id) on delete cascade,
 primary key(class_id,deck_id)
);
create table if not exists public.bw_class_writing(
 class_id uuid references public.bw_classes(id) on delete cascade,
 assignment_id uuid references public.bw_writing_assignments(id) on delete cascade,
 primary key(class_id,assignment_id)
);
alter table public.bw_writing_students add column if not exists roster_id uuid unique references public.bw_class_roster(id) on delete restrict;
alter table public.ev_sessions add column if not exists class_id uuid references public.bw_classes(id) on delete restrict;
alter table public.ev_sessions add column if not exists roster_id uuid references public.bw_class_roster(id) on delete restrict;
alter table public.bw_writing_submissions add column if not exists class_id uuid references public.bw_classes(id) on delete restrict;
alter table public.bw_writing_submissions add column if not exists roster_id uuid references public.bw_class_roster(id) on delete restrict;
grant select(class_id,roster_id) on public.ev_sessions to authenticated;
create index if not exists bw_vocab_class_report on public.ev_sessions(class_id,study_date,deck_id);
create index if not exists bw_writing_class_report on public.bw_writing_submissions(class_id,assignment_id);
do $$
declare t text;
begin
 foreach t in array array['bw_classes','bw_class_roster','bw_class_vocab','bw_class_writing'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select,insert,update on public.%I to authenticated',t);
 execute format('drop policy if exists bw_teacher_only on public.%I',t);
 execute format('create policy bw_teacher_only on public.%I for all to authenticated using (exists(select 1 from public.ev_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.ev_admins where user_id=(select auth.uid())))',t);
 end loop;
end;$$;
grant delete on public.bw_class_vocab,public.bw_class_writing to authenticated;

-- Only class labels are public, not full student rosters.
create or replace function public.bw_class_list()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name) order by name),'[]'::jsonb) from public.bw_classes where active;
$$;
create or replace function public.bw_class_profile(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; r public.bw_class_roster%rowtype; c public.bw_classes%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select * into r from public.bw_class_roster where id=s.roster_id;
 select * into c from public.bw_classes where id=r.class_id;
 return jsonb_build_object('id',s.id,'name',s.name,'roster_id',r.id,'class_id',c.id,'class_name',c.name,'active',coalesce(r.active and c.active,false),
 'decks',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'name',d.name,'published',d.published,'created_at',d.created_at) order by d.created_at) from public.ev_decks d join public.bw_class_vocab v on v.deck_id=d.id where v.class_id=c.id and c.active and r.active and d.published),'[]'::jsonb));
end;$$;
-- First claim is intentionally passwordless. An already claimed profile requires its private recovery code.
create or replace function public.bw_class_claim(p_class uuid,p_name text,p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.bw_class_roster%rowtype; s public.bw_writing_students%rowtype; n text:=btrim(regexp_replace(coalesce(p_name,''),'\s+',' ','g'));
begin
 if coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Mã thiết bị không hợp lệ.'; end if;
 select rr.* into r from public.bw_class_roster rr join public.bw_classes c on c.id=rr.class_id where c.id=p_class and c.active and rr.active and lower(btrim(rr.name))=lower(n) for update of rr;
 if not found then raise exception 'Tên chưa khớp danh sách lớp. Kiểm tra chính tả hoặc hỏi giáo viên.'; end if;
 select * into s from public.bw_writing_students where roster_id=r.id;
 if found then
  if s.token_hash<>sha256(convert_to(p_code,'UTF8')) then raise exception 'Hồ sơ đã được mở trên thiết bị khác. Dùng mã khôi phục hoặc nhờ giáo viên cấp lại.'; end if;
 else
  select * into s from public.bw_writing_students where token_hash=sha256(convert_to(p_code,'UTF8')) for update;
  if found then
   if s.roster_id is not null or lower(btrim(s.name))<>lower(n) then raise exception 'Hồ sơ cũ không khớp tên hoặc đã thuộc lớp khác.'; end if;
   update public.bw_writing_students set roster_id=r.id,name=r.name where id=s.id;
  else
   insert into public.bw_writing_students(name,token_hash,roster_id) values(r.name,sha256(convert_to(p_code,'UTF8')),r.id);
  end if;
 end if;
 return public.bw_class_profile(p_code);
end;$$;
create or replace function public.bw_class_writing_allowed(p_roster uuid,p_assignment uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.bw_class_roster r join public.bw_classes c on c.id=r.class_id join public.bw_class_writing w on w.class_id=c.id where r.id=p_roster and r.active and c.active and w.assignment_id=p_assignment);
$$;
create or replace function public.bw_class_words(p_code text,p_deck uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 if not exists(select 1 from public.bw_class_roster r join public.bw_classes c on c.id=r.class_id join public.bw_class_vocab v on v.class_id=c.id join public.ev_decks d on d.id=v.deck_id where r.id=s.roster_id and r.active and c.active and d.published and d.id=p_deck) then raise exception 'Bộ từ chưa được giao cho lớp.'; end if;
 return coalesce((select jsonb_agg(to_jsonb(w) order by w.created_at,w.id) from public.ev_words w where w.deck_id=p_deck),'[]'::jsonb);
end;$$;
create or replace function public.bw_class_start(p_code text,p_deck uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; r public.bw_class_roster%rowtype; sid uuid;
begin
 s:=public.bw_writing_identity(p_code);
 select * into r from public.bw_class_roster where id=s.roster_id;
 if not exists(select 1 from public.bw_class_roster rr join public.bw_classes c on c.id=rr.class_id join public.bw_class_vocab v on v.class_id=c.id join public.ev_decks d on d.id=v.deck_id where rr.id=r.id and rr.active and c.active and d.published and d.id=p_deck) then raise exception 'Bộ từ chưa được giao cho lớp.'; end if;
 sid:=public.ev_start(p_deck,r.name);
 update public.ev_sessions set class_id=r.class_id,roster_id=r.id,student_key='roster:'||r.id::text where id=sid;
 return sid;
end;$$;
create or replace function public.bw_class_reset(p_roster uuid,p_code text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501'; end if;
 if coalesce(p_code,'') !~ '^[0-9a-f]{32}$' then raise exception 'Mã không hợp lệ.'; end if;
 update public.bw_writing_students set token_hash=sha256(convert_to(p_code,'UTF8')) where roster_id=p_roster;
 if not found then raise exception 'Học sinh chưa mở hồ sơ.'; end if;
end;$$;
create or replace function public.bw_class_claimed(p_class uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(s.roster_id) from public.bw_writing_students s join public.bw_class_roster r on r.id=s.roster_id where r.class_id=p_class),'[]'::jsonb);
end;$$;
create or replace function public.bw_writing_home(p_code text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 return jsonb_build_object('id',s.id,'name',s.name,
 'assignments',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'task',a.task,'published',a.published,'created_at',a.created_at) order by a.created_at desc)
 from public.bw_writing_assignments a where (a.published and public.bw_class_writing_allowed(s.roster_id,a.id)) or exists(select 1 from public.bw_writing_submissions b where b.assignment_id=a.id and b.student_id=s.id)),'[]'::jsonb),
 'submissions',coalesce((select jsonb_agg(to_jsonb(b)-'graded_by' order by b.version desc) from public.bw_writing_submissions b where b.student_id=s.id),'[]'::jsonb));
end;$$;
create or replace function public.bw_writing_prompt(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_writing_assignments%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select * into a from public.bw_writing_assignments where id=p_assignment and ((published and public.bw_class_writing_allowed(s.roster_id,p_assignment)) or exists(select 1 from public.bw_writing_submissions b where b.assignment_id=p_assignment and b.student_id=s.id));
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
   if not a.published or not public.bw_class_writing_allowed(s.roster_id,a.id) or p_version<>1 then raise exception 'Đề chưa mở hoặc lượt nộp không hợp lệ.'; end if;
 end if;
 insert into public.bw_writing_submissions(assignment_id,student_id,student_name,version,essay,class_id,roster_id)
 values(a.id,s.id,s.name,p_version,p_essay,(select class_id from public.bw_class_roster where id=s.roster_id),s.roster_id) returning id into sid;
 return sid;
end;$$;


-- Public direct reads bypass class filtering, so route students through capability RPCs.
drop policy if exists ev_public_decks on public.ev_decks;
drop policy if exists ev_public_words on public.ev_words;
drop policy if exists bw_writing_public_assignments on public.bw_writing_assignments;
revoke execute on function public.ev_start(uuid,text) from public,anon,authenticated;
revoke execute on function public.bw_writing_register(text,text) from public,anon,authenticated;
revoke all on function public.bw_class_writing_allowed(uuid,uuid) from public,anon,authenticated;
revoke all on function public.bw_class_list(),public.bw_class_profile(text),public.bw_class_claim(uuid,text,text),public.bw_class_words(text,uuid),public.bw_class_start(text,uuid) from public,anon,authenticated;
grant execute on function public.bw_class_list(),public.bw_class_profile(text),public.bw_class_claim(uuid,text,text),public.bw_class_words(text,uuid),public.bw_class_start(text,uuid) to anon,authenticated;
revoke all on function public.bw_class_reset(uuid,text),public.bw_class_claimed(uuid) from public,anon,authenticated;
grant execute on function public.bw_class_reset(uuid,text),public.bw_class_claimed(uuid) to authenticated;
commit;
