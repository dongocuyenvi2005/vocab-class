begin;
-- Older results remain intact; elapsed is null for submissions made before this migration.
alter table public.bw_practice_attempts add column if not exists duration_seconds integer check(duration_seconds between 0 and 604800);
create table if not exists public.bw_practice_section_attempts(
 id uuid primary key default gen_random_uuid(),
 assignment_id uuid not null references public.bw_practice_assignments(id) on delete cascade,
 roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
 mode text not null check(mode in ('practice','timed')),
 first_question integer not null check(first_question between 1 and 100),
 last_question integer not null check(last_question between first_question and 100),
 section_title text not null,
 answers jsonb not null check(jsonb_typeof(answers)='array' and jsonb_array_length(answers)=last_question-first_question+1),
 duration_seconds integer check(duration_seconds between 0 and 604800),
 submitted_at timestamptz not null default now(),
 attempt_count integer not null default 1 check(attempt_count>0),
 unique(assignment_id,roster_id,mode,first_question,last_question)
);
alter table public.bw_practice_section_attempts enable row level security;
revoke all on public.bw_practice_section_attempts from public,anon,authenticated;
grant select on public.bw_practice_section_attempts to authenticated;
drop policy if exists bw_teacher_only on public.bw_practice_section_attempts;
create policy bw_teacher_only on public.bw_practice_section_attempts for select to authenticated using(exists(select 1 from public.ev_admins where user_id=(select auth.uid())));
-- One grade interpretation for both the student's report and the teacher's dashboard.
create or replace function public.bw_practice_breakdown(p_key jsonb,p_groups jsonb,p_first integer,p_answers jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare n integer:=jsonb_array_length(p_answers); last_n integer:=p_first+n-1; i integer; j integer; g jsonb; gs integer; ge integer; val text; ok boolean; expected text; handled boolean; used text[]:='{}'; marks jsonb:='[]'; points integer:=0; wrong_n integer:=0; blank_n integer:=0; has_key boolean:=jsonb_array_length(p_key)>0; st text; group_name text;
begin
 if p_first<1 or n<1 or last_n>100 then raise exception 'Số câu không hợp lệ.';end if;
 if has_key and last_n>jsonb_array_length(p_key) then raise exception 'Đáp án không khớp.';end if;
 for i in p_first..last_n loop
  val:=public.bw_practice_normal(p_answers->>(i-p_first));expected:=null;ok:=false;handled:=false;group_name:=null;
  if has_key then
   expected:=p_key->>(i-1);
   for g in select value from jsonb_array_elements(p_groups) loop
    gs:=(g->>0)::integer;ge:=(g->>1)::integer;
    if i between gs and ge then
     if gs<p_first or ge>last_n then raise exception 'Nhóm câu vượt phạm vi phần làm bài.';end if;
     handled:=true;expected:='';group_name:=gs::text||'–'||ge::text;
     if i=gs then used:='{}';end if;
     for j in gs..ge loop
      expected:=expected||case when j=gs then '' else ', ' end||(p_key->>(j-1));
      if val<>'' and not val=any(used) and exists(select 1 from regexp_split_to_table(p_key->>(j-1),'[|]') as alt(v) where public.bw_practice_normal(v)=val) then ok:=true;end if;
     end loop;
     if ok then used:=array_append(used,val);end if;
     exit;
    end if;
   end loop;
   if not handled then ok:=val<>'' and exists(select 1 from regexp_split_to_table(expected,'[|]') as alt(v) where public.bw_practice_normal(v)=val);end if;
  end if;
  if val='' then blank_n:=blank_n+1;st:='blank';
  elsif not has_key then st:='pending';
  elsif ok then points:=points+1;st:='correct';
  else wrong_n:=wrong_n+1;st:='wrong';end if;
  marks:=marks||jsonb_build_array(jsonb_build_object('number',i,'answer',p_answers->>(i-p_first),'expected',expected,'correct',case when has_key then ok else null end,'status',st,'group',group_name));
 end loop;
 return jsonb_build_object('score',case when has_key then points else null end,'total',n,'correct',case when has_key then points else null end,'wrong',case when has_key then wrong_n else null end,'blank',blank_n,'answered',n-blank_n,'pending',case when has_key then 0 else n-blank_n end,'marks',marks);
end$$;
create or replace function public.bw_practice_submit_report(p_code text,p_assignment uuid,p_answers jsonb,p_duration integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype; pts integer;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published for share of a0;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>a.question_count then raise exception 'Số câu không khớp.';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) v where jsonb_typeof(v)<>'string' or char_length(v#>>'{}')>300) then raise exception 'Đáp án không hợp lệ.';end if;
 if p_duration is not null and p_duration not between 0 and 604800 then raise exception 'Thời lượng không hợp lệ.';end if;
 pts:=public.bw_practice_score(a.answer_key,a.unordered_groups,p_answers);
 insert into public.bw_practice_attempts(assignment_id,roster_id,student_name,answers,score,duration_seconds) values(a.id,s.roster_id,s.name,p_answers,pts,p_duration) on conflict(assignment_id,roster_id) do nothing;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 return jsonb_build_object('score',t.score,'submitted_at',t.submitted_at,'answers',t.answers,'duration_seconds',t.duration_seconds,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers));
end$$;
create or replace function public.bw_practice_get_report(p_code text,p_assignment uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 if not found then raise exception 'Chưa nộp bài.';end if;
 return jsonb_build_object('report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers),'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds);
end$$;
-- Keep latest checked result + number of checks per passage/mode; official test remains independent.
create or replace function public.bw_practice_record_section(p_code text,p_assignment uuid,p_section integer,p_mode text,p_answers jsonb,p_duration integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; sec jsonb; first_n integer; last_n integer; t public.bw_practice_section_attempts%rowtype; report jsonb;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published for share of a0;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 if p_section is null or p_section<0 or p_section>=jsonb_array_length(a.sections) or p_mode not in ('practice','timed') or p_mode is null then raise exception 'Phần thi không hợp lệ.';end if;
 sec:=a.sections->p_section;first_n:=(sec->>'start')::integer;last_n:=(sec->>'end')::integer;
 if first_n<1 or last_n>a.question_count or first_n>last_n or jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>last_n-first_n+1 then raise exception 'Số câu không hợp lệ.';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) v where jsonb_typeof(v)<>'string' or char_length(v#>>'{}')>300) then raise exception 'Đáp án không hợp lệ.';end if;
 if p_duration is not null and p_duration not between 0 and 604800 then raise exception 'Thời lượng không hợp lệ.';end if;
 report:=public.bw_practice_breakdown(a.answer_key,a.unordered_groups,first_n,p_answers);
 insert into public.bw_practice_section_attempts(assignment_id,roster_id,mode,first_question,last_question,section_title,answers,duration_seconds)
 values(a.id,s.roster_id,p_mode,first_n,last_n,sec->>'title',p_answers,p_duration)
 on conflict(assignment_id,roster_id,mode,first_question,last_question) do update set answers=excluded.answers,duration_seconds=excluded.duration_seconds,submitted_at=now(),section_title=excluded.section_title,attempt_count=public.bw_practice_section_attempts.attempt_count+1 returning * into t;
 return report||jsonb_build_object('duration_seconds',t.duration_seconds,'submitted_at',t.submitted_at,'attempt_count',t.attempt_count);
end$$;
-- Teacher reporting uses the current key, including on earlier submissions.
create or replace function public.bw_practice_teacher_report(p_assignment uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.bw_practice_assignments%rowtype; whole jsonb; parts jsonb;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501';end if;
 select * into a from public.bw_practice_assignments where id=p_assignment;
 if not found then raise exception 'Không tìm thấy đề.';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'roster_id',t.roster_id,'student_name',t.student_name,'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers)) order by t.submitted_at desc),'[]') into whole from public.bw_practice_attempts t where t.assignment_id=a.id;
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'roster_id',t.roster_id,'mode',t.mode,'first_question',t.first_question,'last_question',t.last_question,'section_title',t.section_title,'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds,'attempt_count',t.attempt_count,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,t.first_question,t.answers)) order by t.submitted_at desc),'[]') into parts from public.bw_practice_section_attempts t where t.assignment_id=a.id;
 return jsonb_build_object('official',whole,'sections',parts);
end$$;
revoke all on function public.bw_practice_breakdown(jsonb,jsonb,integer,jsonb),public.bw_practice_submit_report(text,uuid,jsonb,integer),public.bw_practice_get_report(text,uuid),public.bw_practice_record_section(text,uuid,integer,text,jsonb,integer),public.bw_practice_teacher_report(uuid) from public,anon,authenticated;
grant execute on function public.bw_practice_submit_report(text,uuid,jsonb,integer),public.bw_practice_get_report(text,uuid),public.bw_practice_record_section(text,uuid,integer,text,jsonb,integer) to anon,authenticated;
grant execute on function public.bw_practice_teacher_report(uuid) to authenticated;
commit;
