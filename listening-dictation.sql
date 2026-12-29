-- Required evidence dictation for new Listening attempts. Historical submissions are untouched.
alter table public.bw_lis_progress add column if not exists dictation_stamp timestamptz;
alter table public.bw_lis_progress add column if not exists dictation_items jsonb not null default '{}'::jsonb;

create or replace function public.bw_lis_dictation_reset()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' then
  if new.submitted_at is not distinct from old.submitted_at then return new;end if;
 end if;
 if exists(select 1 from public.bw_lis_assignments l join public.bw_lis_units u using(unit_code) where l.assignment_id=new.assignment_id and u.skill='listening') then
  update public.bw_lis_progress set dictation_stamp=new.submitted_at,dictation_items='{}'::jsonb where assignment_id=new.assignment_id and roster_id=new.roster_id;
 end if;
 return new;
end $$;
revoke all on function public.bw_lis_dictation_reset() from public,anon,authenticated;
create trigger bw_lis_dictation_reset after insert or update of submitted_at on public.bw_practice_attempts for each row execute function public.bw_lis_dictation_reset();

-- Internal helper; all student entry points must use the existing roster identity check.
create or replace function public.bw_lis_dictation_state(p_assignment uuid,p_roster uuid,p_detail boolean)
returns jsonb language plpgsql stable set search_path='' as $$
declare p record;r jsonb;nums integer[];n integer;done_count integer:=0;items jsonb:='{}'::jsonb;
begin
 select pr.dictation_stamp,pr.dictation_items,t.submitted_at,t.answers,a.answer_key,a.unordered_groups,u.part_no
 into p from public.bw_lis_progress pr
 join public.bw_practice_attempts t using(assignment_id,roster_id)
 join public.bw_practice_assignments a on a.id=pr.assignment_id
 join public.bw_lis_assignments l on l.assignment_id=pr.assignment_id
 join public.bw_lis_units u on u.unit_code=l.unit_code and u.skill='listening'
 where pr.assignment_id=p_assignment and pr.roster_id=p_roster;
 if not found or p.dictation_stamp is null or p.dictation_stamp is distinct from p.submitted_at then
  return jsonb_build_object('enabled',false,'required',0,'done',0,'pending',false,'numbers','[]'::jsonb,'items','{}'::jsonb);
 end if;
 r:=public.bw_practice_breakdown(p.answer_key,p.unordered_groups,1,p.answers);
 select coalesce(array_agg((m->>'number')::int+(p.part_no-1)*10 order by (m->>'number')::int),'{}'::int[]) into nums
 from jsonb_array_elements(r->'marks') m where m->>'status' in ('wrong','blank');
 foreach n in array nums loop
  if p.dictation_items->n::text->>'done'='true' then done_count:=done_count+1;end if;
  if p_detail and p.dictation_items ? n::text then items:=items||jsonb_build_object(n::text,p.dictation_items->n::text);end if;
 end loop;
 return jsonb_build_object('enabled',true,'required',cardinality(nums),'done',done_count,'pending',done_count<cardinality(nums),'numbers',to_jsonb(nums),'items',items);
end $$;
revoke all on function public.bw_lis_dictation_state(uuid,uuid,boolean) from public,anon,authenticated;

create or replace function public.bw_lis_dictation_words(p_text text)
returns text language sql immutable set search_path='' as $$
 select trim(regexp_replace(regexp_replace(lower(replace(replace(coalesce(p_text,''),'’',''''),'‘','''')),'[^a-z0-9'' ]+',' ','g'),'[[:space:]]+',' ','g'))
$$;
revoke all on function public.bw_lis_dictation_words(text) from public,anon,authenticated;

create or replace function public.bw_lis_dictation_check(p_code text,p_assignment uuid,p_submitted_at timestamptz,p_number integer,p_text text,p_confirm boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;p public.bw_lis_progress%rowtype;u public.bw_lis_units%rowtype;rep jsonb;st jsonb;ref text;target text;typed text;prior jsonb;item jsonb;local_n int;min_words int;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.retake_started_at is not null or p.dictation_stamp is distinct from p_submitted_at or p_submitted_at is null then raise exception 'Phiên Dictation đã thay đổi. Hãy mở lại bài.';end if;
 select * into u from public.bw_lis_units where unit_code=ctx.unit and skill='listening';
 if not found then raise exception 'Chỉ áp dụng cho Listening.';end if;
 st:=public.bw_lis_dictation_state(p_assignment,ctx.rid,true);
 if not (st->'numbers' @> jsonb_build_array(p_number)) then raise exception 'Chỉ chép dẫn chứng của câu sai hoặc bỏ trống.';end if;
 prior:=st->'items'->p_number::text;
 if prior->>'done'='true' then return st;end if;
 if p_text is null or char_length(p_text)>8000 then raise exception 'Bản chép không hợp lệ.';end if;
 -- Retain the original RPC signature, but never let confirmation bypass a mismatch.
 if p_confirm then raise exception 'Em cần sửa đúng bản chép trước khi sang câu tiếp theo.';end if;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 local_n:=p_number-(u.part_no-1)*10;
 -- Each review entry keeps its original evidence and its own ordered
 -- dictation_lines array of [start_seconds, end_seconds, spoken_text].
 select string_agg(cue->>2,' ' order by idx) into ref
 from jsonb_array_elements(u.review->(public.bw_lis_evidence_index(rep,local_n)-1)->'dictation_lines')
 with ordinality as cues(cue,idx);
 target:=public.bw_lis_dictation_words(ref);typed:=public.bw_lis_dictation_words(p_text);
 if target='' then raise exception 'Chưa có câu nghe đã đối chiếu. Báo giáo viên kiểm tra.';end if;
 min_words:=least(5,cardinality(string_to_array(target,' ')));
 if typed='' or cardinality(string_to_array(typed,' '))<min_words then raise exception 'Em cần nghe và gõ lại đoạn dẫn chứng trước khi kiểm tra.';end if;
 item:=jsonb_build_object('text',p_text,'exact',typed=target,'done',typed=target);
 update public.bw_lis_progress set dictation_items=jsonb_set(dictation_items,array[p_number::text],item,true),updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return public.bw_lis_dictation_state(p_assignment,ctx.rid,true);
end $$;
revoke all on function public.bw_lis_dictation_check(text,uuid,timestamptz,integer,text,boolean) from public,anon,authenticated;
grant execute on function public.bw_lis_dictation_check(text,uuid,timestamptz,integer,text,boolean) to anon,authenticated;

CREATE OR REPLACE FUNCTION public.bw_lis_review(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;u public.bw_lis_units%rowtype;rep jsonb;first_n int;explanations jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 first_n:=coalesce((u.question_meta->0->>'number')::int,(u.part_no-1)*10+1);
 select coalesce(jsonb_agg(
   jsonb_set(u.review->(ref.idx-1),'{number}',to_jsonb(first_n+ord::int-1)) ||
   case when u.skill='listening' and nullif(u.review->(ref.idx-1)->>'script_context','') is null then
    jsonb_build_object('context_nearby',coalesce((
      select jsonb_agg(jsonb_build_object('number',first_n+j::int-1,'evidence',v->>'evidence','clip',v->'clip') order by j)
      from jsonb_array_elements(u.review) with ordinality as nearby(v,j)
      where j between greatest(1,ref.idx-1) and least(jsonb_array_length(u.review),ref.idx+1)
        and j<>ref.idx and nullif(v->>'evidence','') is not null
    ),'[]'::jsonb))
   else '{}'::jsonb end order by ord),'[]'::jsonb)
 into explanations
 from jsonb_array_elements(rep->'report'->'marks') with ordinality z(m,ord)
 cross join lateral (select public.bw_lis_evidence_index(rep,ord::int) as idx) ref
 where m->>'status' in ('wrong','blank') or (u.question_meta->0->>'format') in ('reading','listening');
 return rep||jsonb_build_object('part',u.part_no,'first',first_n,'topic',u.topic,'review',explanations,'dictation',public.bw_lis_dictation_state(p_assignment,ctx.rid,true));
end $function$
;
CREATE OR REPLACE FUNCTION public.bw_lis_start(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ctx record;
  u record;
  p public.bw_lis_progress%rowtype;
  submitted timestamptz;
begin
  select * into ctx from public.bw_lis_context(p_code,p_assignment);
  select src.topic,src.test_no,src.part_no,d.cards,d.indices into strict u
    from public.bw_lis_units src join bw_study.decks d using(unit_code)
   where src.unit_code=ctx.unit;
  insert into public.bw_lis_progress(assignment_id,roster_id,passed_at)
    values(p_assignment,ctx.rid,case when cardinality(u.indices)=0 then now() end)
    on conflict(assignment_id,roster_id) do update set passed_at=excluded.passed_at
      where bw_lis_progress.passed_at is null and excluded.passed_at is not null;
  select * into strict p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid;
  select submitted_at into submitted from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid;
  return jsonb_build_object('topic',u.topic,'test',u.test_no,'part',u.part_no,'vocab',u.cards,
    'seen',bw_study.visible_seen(u.indices,p.seen),'score',p.score,'score_total',p.score_total,
    'attempts',p.attempts,'passed',p.passed_at is not null,'submitted_at',submitted,
    'dictation',public.bw_lis_dictation_state(p_assignment,ctx.rid,false),'retake_started_at',p.retake_started_at,'quiz',bw_study.questions(p.quiz,cardinality(u.indices)));
end $function$
;
CREATE OR REPLACE FUNCTION public.bw_lis_begin_retake(p_code text, p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ctx record;p public.bw_lis_progress%rowtype; stamp timestamptz;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.passed_at is null then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 if not exists(select 1 from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid) then raise exception 'Chưa có bài đã nộp để làm lại.';end if;
 if (public.bw_lis_dictation_state(p_assignment,ctx.rid,false)->>'pending')::boolean then raise exception 'Em cần hoàn thành Dictation của lần nộp trước khi làm lại.';end if;
 stamp:=coalesce(p.retake_started_at,clock_timestamp());
 update public.bw_lis_progress set retake_started_at=stamp,updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('retake_started_at',stamp);
end $function$
;
CREATE OR REPLACE FUNCTION public.bw_practice_home(p_code text, p_skill text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 if p_skill not in ('reading','listening') then raise exception 'Kỹ năng không hợp lệ.';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'question_count',a.question_count,'score',t.score,'submitted_at',t.submitted_at,'dictation',case when p_skill='listening' and t.id is not null then public.bw_lis_dictation_state(a.id,r.id,false) end,'created_at',a.created_at,
 'sections',coalesce((select jsonb_agg(jsonb_build_object('title',x->>'title','start',x->'start','end',x->'end','types',x->'types') order by ord) from jsonb_array_elements(a.sections) with ordinality z(x,ord)),'[]'::jsonb)) order by a.created_at desc)
 from public.bw_practice_assignments a join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a.class_id and r.active
 join public.bw_classes c on c.id=a.class_id and c.active left join public.bw_practice_attempts t on t.assignment_id=a.id and t.roster_id=r.id
 where a.skill=p_skill and a.published),'[]'::jsonb);
end$function$
;
CREATE OR REPLACE FUNCTION public.bw_practice_teacher_report(p_assignment uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a public.bw_practice_assignments%rowtype; whole jsonb; parts jsonb;
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501';end if;
 select * into a from public.bw_practice_assignments where id=p_assignment;
 if not found then raise exception 'Không tìm thấy đề.';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'roster_id',t.roster_id,'student_name',t.student_name,'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds,'dictation',case when a.skill='listening' then public.bw_lis_dictation_state(a.id,t.roster_id,false) end,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,1,t.answers)) order by t.submitted_at desc),'[]') into whole from public.bw_practice_attempts t where t.assignment_id=a.id;
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'roster_id',t.roster_id,'mode',t.mode,'first_question',t.first_question,'last_question',t.last_question,'section_title',t.section_title,'submitted_at',t.submitted_at,'duration_seconds',t.duration_seconds,'attempt_count',t.attempt_count,'report',public.bw_practice_breakdown(a.answer_key,a.unordered_groups,t.first_question,t.answers)) order by t.submitted_at desc),'[]') into parts from public.bw_practice_section_attempts t where t.assignment_id=a.id;
 return jsonb_build_object('official',whole,'sections',parts);
end$function$
;
