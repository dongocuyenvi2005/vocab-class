-- Additive migration: class-scoped Reading / Listening.
begin;
create table if not exists public.bw_practice_assignments (
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.bw_classes(id) on delete restrict,
 skill text not null check (skill in ('reading','listening')),
 title text not null check (char_length(btrim(title)) between 1 and 160),
 question_count integer not null check (question_count between 1 and 100),
 answer_key jsonb not null default '[]' check (jsonb_typeof(answer_key)='array' and (jsonb_array_length(answer_key)=0 or jsonb_array_length(answer_key)=question_count)),
 unordered_groups jsonb not null default '[]' check(jsonb_typeof(unordered_groups)='array'),
 pdf_link text not null default '' check (char_length(pdf_link)<=2048 and (pdf_link='' or pdf_link like 'https://%')),
 audio_link text not null default '' check (char_length(audio_link)<=2048 and (audio_link='' or audio_link like 'https://%')),
 file_chunks integer not null default 0 check(file_chunks between 0 and 40),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create index if not exists bw_practice_class_skill on public.bw_practice_assignments(class_id,skill,created_at desc);
create table if not exists public.bw_practice_documents (
 assignment_id uuid not null references public.bw_practice_assignments(id) on delete cascade,
 part integer not null check(part between 0 and 39),
 payload bytea not null check(octet_length(payload) between 1 and 300000),
 primary key(assignment_id,part)
);
create table if not exists public.bw_practice_attempts(
 id uuid primary key default gen_random_uuid(),
 assignment_id uuid not null references public.bw_practice_assignments(id) on delete cascade,
 roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
 student_name text not null,
 answers jsonb not null check(jsonb_typeof(answers)='array'),
 score integer check(score between 0 and 100),
 submitted_at timestamptz not null default now(),
 unique(assignment_id,roster_id)
);
create index if not exists bw_practice_attempt_roster on public.bw_practice_attempts(roster_id,assignment_id);
do $$declare t text;begin
 foreach t in array array['bw_practice_assignments','bw_practice_documents','bw_practice_attempts'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('drop policy if exists bw_teacher_only on public.%I',t);
  execute format('create policy bw_teacher_only on public.%I for all to authenticated using (exists(select 1 from public.ev_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.ev_admins where user_id=(select auth.uid())))',t);
 end loop;
end$$;
-- Helper exposed to no client; student RPCs call with the existing device identity.
create or replace function public.bw_practice_normal(p text) returns text language sql immutable set search_path='' as $$
 select lower(btrim(regexp_replace(coalesce(p,''),'[[:space:]]+',' ','g')))
$$;
create or replace function public.bw_practice_score(p_key jsonb,p_groups jsonb,p_answers jsonb) returns integer language plpgsql immutable set search_path='' as $$
declare n integer:=jsonb_array_length(p_key); i integer; j integer; g jsonb; start_n integer; end_n integer; seen integer[]:='{}'; used text[]; val text; total integer:=0; correct boolean;
begin
 if n=0 then return null; end if;
 if jsonb_typeof(p_answers)<>'array' or jsonb_array_length(p_answers)<>n then raise exception 'Số câu không khớp.'; end if;
 for g in select value from jsonb_array_elements(p_groups) loop
  if jsonb_typeof(g)<>'array' or jsonb_array_length(g)<>2 then raise exception 'Nhóm câu không hợp lệ.'; end if;
  start_n:=(g->>0)::integer; end_n:=(g->>1)::integer;
  if start_n<1 or end_n>n or start_n>=end_n then raise exception 'Nhóm câu không hợp lệ.'; end if;
  used:='{}';
  for i in start_n..end_n loop
   if i=any(seen) then raise exception 'Nhóm câu bị trùng.'; end if;
   seen:=array_append(seen,i);val:=public.bw_practice_normal(p_answers->>(i-1));
   if val='' or val=any(used) then continue; end if;
   correct:=false;
   for j in start_n..end_n loop
    if exists(select 1 from regexp_split_to_table(p_key->>(j-1),'[|]') as alt(v) where public.bw_practice_normal(v)=val) then correct:=true;exit;end if;
   end loop;
   if correct then total:=total+1;used:=array_append(used,val);end if;
  end loop;
 end loop;
 for i in 1..n loop
  if i=any(seen) then continue;end if;
  val:=public.bw_practice_normal(p_answers->>(i-1));
  if val<>'' and exists(select 1 from regexp_split_to_table(p_key->>(i-1),'[|]') as alt(v) where public.bw_practice_normal(v)=val) then total:=total+1;end if;
 end loop;
 return total;
end$$;
create or replace function public.bw_practice_home(p_code text,p_skill text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 if p_skill not in ('reading','listening') then raise exception 'Kỹ năng không hợp lệ.';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'question_count',a.question_count,'score',t.score,'submitted_at',t.submitted_at,'created_at',a.created_at) order by a.created_at desc)
 from public.bw_practice_assignments a join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a.class_id and r.active
 join public.bw_classes c on c.id=a.class_id and c.active
 left join public.bw_practice_attempts t on t.assignment_id=a.id and t.roster_id=r.id
 where a.skill=p_skill and a.published),'[]'::jsonb);
end$$;
create or replace function public.bw_practice_open(p_code text,p_assignment uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype; chunks jsonb;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 select coalesce(jsonb_agg(encode(payload,'base64') order by part),'[]'::jsonb) into chunks from public.bw_practice_documents where assignment_id=a.id;
 if jsonb_array_length(chunks)<>a.file_chunks then raise exception 'File đề chưa tải lên đầy đủ.';end if;
 return jsonb_build_object('id',a.id,'title',a.title,'skill',a.skill,'question_count',a.question_count,'unordered_groups',a.unordered_groups,'pdf_link',a.pdf_link,'audio_link',a.audio_link,'chunks',chunks,'answers',t.answers,'score',t.score,'submitted_at',t.submitted_at);
end$$;
create or replace function public.bw_practice_submit(p_code text,p_assignment uuid,p_answers jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype; pts integer;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published for share of a0;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>a.question_count then raise exception 'Số câu không khớp.';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) v where jsonb_typeof(v)<>'string' or char_length(v#>>'{}')>300) then raise exception 'Đáp án không hợp lệ.';end if;
 pts:=public.bw_practice_score(a.answer_key,a.unordered_groups,p_answers);
 insert into public.bw_practice_attempts(assignment_id,roster_id,student_name,answers,score) values(a.id,s.roster_id,s.name,p_answers,pts)
 on conflict(assignment_id,roster_id) do nothing;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 return jsonb_build_object('score',t.score,'submitted_at',t.submitted_at,'answers',t.answers);
end$$;
-- A teacher can add or correct the key and recalculate previously submitted results.
create or replace function public.bw_practice_set_key(p_assignment uuid,p_key jsonb,p_groups jsonb) returns void language plpgsql security definer set search_path='' as $$
declare a public.bw_practice_assignments%rowtype; blank jsonb;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501';end if;
 select * into a from public.bw_practice_assignments where id=p_assignment for update;
 if not found then raise exception 'Không tìm thấy đề.';end if;
 if jsonb_typeof(p_key) is distinct from 'array' or jsonb_array_length(p_key) not in (0,a.question_count) or jsonb_typeof(p_groups) is distinct from 'array' then raise exception 'Đáp án không hợp lệ.';end if;
 if exists(select 1 from jsonb_array_elements(p_key) v where jsonb_typeof(v)<>'string' or char_length(btrim(v#>>'{}')) not between 1 and 300) then raise exception 'Đáp án không hợp lệ.';end if;
 select jsonb_agg(''::text) into blank from generate_series(1,a.question_count);
 if jsonb_array_length(p_key)>0 then perform public.bw_practice_score(p_key,p_groups,blank);end if;
 update public.bw_practice_assignments set answer_key=p_key,unordered_groups=p_groups where id=a.id;
 update public.bw_practice_attempts set score=public.bw_practice_score(p_key,p_groups,answers) where assignment_id=a.id;
end$$;
-- Atomic class-first creation of existing Vocabulary and Writing assignments.
create or replace function public.bw_create_class_vocab(p_class uuid,p_name text) returns uuid language plpgsql security invoker set search_path='' as $$
declare d uuid;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.';end if;
 if not exists(select 1 from public.bw_classes where id=p_class and active) then raise exception 'Lớp không hoạt động.';end if;
 insert into public.ev_decks(name) values(btrim(p_name)) returning id into d;
 insert into public.bw_class_vocab(class_id,deck_id) values(p_class,d);
 return d;
end$$;
create or replace function public.bw_create_class_writing(p_class uuid,p_title text,p_task smallint,p_prompt text,p_image text,p_published boolean,p_deadline timestamptz) returns uuid language plpgsql security invoker set search_path='' as $$
declare d uuid;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.';end if;
 if not exists(select 1 from public.bw_classes where id=p_class and active) then raise exception 'Lớp không hoạt động.';end if;
 insert into public.bw_writing_assignments(title,task,prompt,image_data,published,deadline_at) values(p_title,p_task,p_prompt,coalesce(p_image,''),p_published,p_deadline) returning id into d;
 insert into public.bw_class_writing(class_id,assignment_id) values(p_class,d);
 return d;
end$$;
revoke all on function public.bw_practice_normal(text),public.bw_practice_score(jsonb,jsonb,jsonb),public.bw_practice_home(text,text),public.bw_practice_open(text,uuid),public.bw_practice_submit(text,uuid,jsonb),public.bw_practice_set_key(uuid,jsonb,jsonb),public.bw_create_class_vocab(uuid,text),public.bw_create_class_writing(uuid,text,smallint,text,text,boolean,timestamptz) from public,anon,authenticated;
grant execute on function public.bw_practice_home(text,text),public.bw_practice_open(text,uuid),public.bw_practice_submit(text,uuid,jsonb) to anon,authenticated;
grant execute on function public.bw_practice_set_key(uuid,jsonb,jsonb),public.bw_create_class_vocab(uuid,text),public.bw_create_class_writing(uuid,text,smallint,text,text,boolean,timestamptz) to authenticated;
commit;
