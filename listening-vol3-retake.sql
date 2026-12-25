alter table public.bw_lis_progress add column if not exists retake_started_at timestamptz;
create table if not exists public.bw_lis_attempt_history(
 id uuid primary key default gen_random_uuid(),
 assignment_id uuid not null references public.bw_lis_assignments(assignment_id) on delete cascade,
 roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
 answers jsonb not null check(jsonb_typeof(answers)='array'),
 score integer,
 submitted_at timestamptz not null,
 duration_seconds integer,
 archived_at timestamptz not null default now(),
 unique(assignment_id,roster_id,submitted_at)
);
alter table public.bw_lis_attempt_history enable row level security;
revoke all on public.bw_lis_attempt_history from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.bw_lis_quiz(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;v jsonb;n int;p public.bw_lis_progress%rowtype;i int;opts int[];q jsonb:='[]';kinds text[];kind text;field text;pos int:=0;item jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select vocab into v from public.bw_lis_units where unit_code=ctx.unit;n:=jsonb_array_length(v);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or cardinality(p.seen)<n then raise exception 'Học hết từ vựng trước.';end if;
 if p.quiz is not null then return (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(p.quiz) with ordinality z(x,ord));end if;
 select array_agg(t order by random()) into kinds from unnest(array['en_vi','en_vi','en_vi','vi_en','vi_en','vi_en','audio','audio','ipa','ipa']) t;
 for i in select k from generate_series(0,n-1) k order by random() limit 10 loop
  pos:=pos+1;kind:=kinds[pos];
  if kind in ('audio','ipa') and coalesce(v->i->>'ipa','')='' then kind:='vi_en';end if;
  field:=case when kind='en_vi' then 'meaning' else 'word' end;
  select array_agg(k order by random()) into opts from (
   select i as k union all select k from (
    select k from (
     select distinct on (v->k->>field) k from generate_series(0,n-1) k where k<>i and v->k->>field<>v->i->>field order by v->k->>field,k
    ) pool order by random() limit 3
   ) d
  ) s;
  if cardinality(opts)<>4 then raise exception 'Không đủ lựa chọn từ vựng.';end if;
  item:=jsonb_build_object('type',kind,'options',(select jsonb_agg(v->k->>field order by ord) from unnest(opts) with ordinality a(k,ord)),'correct',array_position(opts,i)-1);
  if kind='en_vi' then item:=item||jsonb_build_object('prompt',v->i->>'word');
  elsif kind='vi_en' then item:=item||jsonb_build_object('prompt',v->i->>'meaning');
  elsif kind='ipa' then item:=item||jsonb_build_object('prompt',v->i->>'ipa');
  else item:=item||jsonb_build_object('speech',v->i->>'word','ipa',v->i->>'ipa');end if;
  q:=q||jsonb_build_array(item);
 end loop;
 update public.bw_lis_progress set quiz=q,updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(q) with ordinality z(x,ord));
end $function$;
CREATE OR REPLACE FUNCTION public.bw_lis_quiz_submit(p_code text, p_assignment uuid, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;p public.bw_lis_progress%rowtype;i int;points int:=0;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.quiz is null then raise exception 'Bài khảo không hoạt động.';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>10 then raise exception 'Trả lời đủ 10 câu.';end if;
 for i in 0..9 loop
 if jsonb_typeof(p_answers->i) is distinct from 'number' or (p_answers->>i) !~ '^[0-3]$' then raise exception 'Trả lời đủ 10 câu.';end if;
 if p_answers->i=p.quiz->i->'correct' then points:=points+1;end if;
 end loop;
 update public.bw_lis_progress set quiz=null,score=case when p.passed_at is not null then greatest(p.score,points) else points end,attempts=attempts+1,passed_at=coalesce(p.passed_at,case when points>=8 then now() else null end),updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('score',points,'passed',p.passed_at is not null or points>=8,'attempt_passed',points>=8);
end$function$;
CREATE OR REPLACE FUNCTION public.bw_lis_start(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;u public.bw_lis_units%rowtype;p public.bw_lis_progress%rowtype;t public.bw_practice_attempts%rowtype;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 insert into public.bw_lis_progress(assignment_id,roster_id) values(p_assignment,ctx.rid) on conflict do nothing;
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid;
 select * into t from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('topic',u.topic,'test',u.test_no,'part',u.part_no,'vocab',u.vocab,'seen',p.seen,'score',p.score,'attempts',p.attempts,'passed',p.passed_at is not null,
 'submitted_at',t.submitted_at,'retake_started_at',p.retake_started_at,'quiz',case when p.quiz is not null then (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(p.quiz) with ordinality q(x,ord)) else null end);
end$function$;
CREATE OR REPLACE FUNCTION public.bw_lis_material(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;u public.bw_lis_units%rowtype;t public.bw_practice_attempts%rowtype;p public.bw_lis_progress%rowtype;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid;
 if not found or p.passed_at is null then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 select * into t from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('topic',u.topic,'part',u.part_no,'questions',u.question_meta,'page_count',u.page_count,'answers',case when p.retake_started_at is null then t.answers else null end,'submitted_at',case when p.retake_started_at is null then t.submitted_at else null end,'retake_started_at',p.retake_started_at,'audio_chunks',(select count(*) from public.bw_lis_assets where unit_code=ctx.unit and kind='audio' and item_no=1));
end$function$;
create or replace function public.bw_lis_begin_retake(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare ctx record;p public.bw_lis_progress%rowtype; stamp timestamptz;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.passed_at is null then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 if not exists(select 1 from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid) then raise exception 'Chưa có bài đã nộp để làm lại.';end if;
 stamp:=coalesce(p.retake_started_at,clock_timestamp());
 update public.bw_lis_progress set retake_started_at=stamp,updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('retake_started_at',stamp);
end $fn$;
revoke all on function public.bw_lis_begin_retake(text,uuid) from public;
grant execute on function public.bw_lis_begin_retake(text,uuid) to anon,authenticated;
create or replace function public.bw_lis_submit_attempt(p_code text,p_assignment uuid,p_answers jsonb,p_duration integer,p_retake_started_at timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare ctx record;s public.bw_writing_students%rowtype;a public.bw_practice_assignments%rowtype;p public.bw_lis_progress%rowtype;t public.bw_practice_attempts%rowtype;pts integer;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 s:=public.bw_writing_identity(p_code);
 select * into a from public.bw_practice_assignments where id=p_assignment for share;
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.passed_at is null then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 if p.retake_started_at is distinct from p_retake_started_at then raise exception 'Phiên làm bài đã thay đổi. Mở lại đề để tiếp tục.';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>a.question_count then raise exception 'Số câu không khớp.';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) v where jsonb_typeof(v)<>'string' or char_length(v#>>'{}')>300) then raise exception 'Đáp án không hợp lệ.';end if;
 if p_duration is not null and p_duration not between 0 and 604800 then raise exception 'Thời lượng không hợp lệ.';end if;
 pts:=public.bw_practice_score(a.answer_key,a.unordered_groups,p_answers);
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=ctx.rid for update;
 if found then
  if p.retake_started_at is not null then
   insert into public.bw_lis_attempt_history(assignment_id,roster_id,answers,score,submitted_at,duration_seconds) values(a.id,ctx.rid,t.answers,t.score,t.submitted_at,t.duration_seconds) on conflict do nothing;
   update public.bw_practice_attempts set student_name=s.name,answers=p_answers,score=pts,duration_seconds=p_duration,submitted_at=clock_timestamp() where id=t.id returning * into t;
  end if;
 else
  insert into public.bw_practice_attempts(assignment_id,roster_id,student_name,answers,score,duration_seconds) values(a.id,ctx.rid,s.name,p_answers,pts,p_duration) returning * into t;
 end if;
 update public.bw_lis_progress set retake_started_at=null,updated_at=now() where assignment_id=a.id and roster_id=ctx.rid;
 return jsonb_build_object('score',t.score,'submitted_at',t.submitted_at,'answers',t.answers,'duration_seconds',t.duration_seconds,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers));
end $fn$;
revoke all on function public.bw_lis_submit_attempt(text,uuid,jsonb,integer,timestamptz) from public;
grant execute on function public.bw_lis_submit_attempt(text,uuid,jsonb,integer,timestamptz) to anon,authenticated;
CREATE OR REPLACE FUNCTION public.bw_practice_submit_report(p_code text, p_assignment uuid, p_answers jsonb, p_duration integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype; pts integer;
begin
 if exists(select 1 from public.bw_lis_assignments where assignment_id=p_assignment) then return public.bw_lis_submit_attempt(p_code,p_assignment,p_answers,p_duration,null);end if;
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
end$function$;
CREATE OR REPLACE FUNCTION public.bw_practice_get_report(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 if exists(select 1 from public.bw_lis_progress where assignment_id=a.id and roster_id=s.roster_id and retake_started_at is not null) then raise exception 'Hãy nộp lần làm lại trước khi xem kết quả.';end if;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 if not found then raise exception 'Chưa nộp bài.';end if;
 return jsonb_build_object('report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers),'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds);
end$function$;
