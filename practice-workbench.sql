-- Structured practice is optional. Older PDF-only assignments keep their original workflow.
begin;
alter table public.bw_practice_assignments add column if not exists sections jsonb not null default '[]'::jsonb check(jsonb_typeof(sections)='array' and octet_length(sections::text)<=524288);
create or replace function public.bw_practice_material(p_code text,p_assignment uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; t public.bw_practice_attempts%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 select * into t from public.bw_practice_attempts where assignment_id=a.id and roster_id=s.roster_id;
 return jsonb_build_object('id',a.id,'title',a.title,'skill',a.skill,'question_count',a.question_count,'sections',a.sections,'audio_link',a.audio_link,'has_key',jsonb_array_length(a.answer_key)>0,'unordered_groups',a.unordered_groups,'answers',t.answers,'score',t.score,'submitted_at',t.submitted_at);
end$$;
create or replace function public.bw_practice_home(p_code text,p_skill text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 if p_skill not in ('reading','listening') then raise exception 'Kỹ năng không hợp lệ.';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'question_count',a.question_count,'score',t.score,'submitted_at',t.submitted_at,'created_at',a.created_at,
 'sections',coalesce((select jsonb_agg(jsonb_build_object('title',x->>'title','start',x->'start','end',x->'end','types',x->'types') order by ord) from jsonb_array_elements(a.sections) with ordinality z(x,ord)),'[]'::jsonb)) order by a.created_at desc)
 from public.bw_practice_assignments a join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a.class_id and r.active
 join public.bw_classes c on c.id=a.class_id and c.active left join public.bw_practice_attempts t on t.assignment_id=a.id and t.roster_id=r.id
 where a.skill=p_skill and a.published),'[]'::jsonb);
end$$;
-- Practice review is intentionally available to a member of the assigned class.
-- It does NOT submit or alter the official test result.
create or replace function public.bw_practice_review(p_code text,p_assignment uuid,p_section integer,p_answers jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype; a public.bw_practice_assignments%rowtype; sec jsonb; first_n integer; last_n integer; n integer; i integer; j integer; g jsonb; gs integer; ge integer; val text; ok boolean; used text[]:='{}'; marks jsonb:='[]'; points integer:=0; expected text; handled boolean;
begin
 s:=public.bw_writing_identity(p_code);
 select a0.* into a from public.bw_practice_assignments a0 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a0.class_id and r.active join public.bw_classes c on c.id=a0.class_id and c.active where a0.id=p_assignment and a0.published;
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
 if jsonb_array_length(a.answer_key)=0 then return jsonb_build_object('score',null,'marks','[]'::jsonb);end if;
 if p_section is null or p_section<0 or p_section>=jsonb_array_length(a.sections) then raise exception 'Passage không hợp lệ.';end if;
 sec:=a.sections->p_section;first_n:=(sec->>'start')::integer;last_n:=(sec->>'end')::integer;n:=last_n-first_n+1;
 if first_n<1 or last_n>a.question_count or n<1 or jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>n then raise exception 'Số câu không hợp lệ.';end if;
 if exists(select 1 from jsonb_array_elements(p_answers) v where jsonb_typeof(v)<>'string' or char_length(v#>>'{}')>300) then raise exception 'Đáp án không hợp lệ.';end if;
 for i in first_n..last_n loop
  val:=public.bw_practice_normal(p_answers->>(i-first_n)); expected:=a.answer_key->>(i-1);ok:=false;handled:=false;
  for g in select value from jsonb_array_elements(a.unordered_groups) loop
   gs:=(g->>0)::integer;ge:=(g->>1)::integer;
   if i between gs and ge then
    if gs<first_n or ge>last_n then raise exception 'Nhóm câu vượt passage.';end if;
    handled:=true; expected:='';
    if i=gs then used:='{}';end if;
    for j in gs..ge loop
     expected:=expected||case when j=gs then '' else ', ' end||(a.answer_key->>(j-1));
     if val<>'' and not val=any(used) and exists(select 1 from regexp_split_to_table(a.answer_key->>(j-1),'[|]') as alt(v) where public.bw_practice_normal(v)=val) then ok:=true;end if;
    end loop;
    if ok then used:=array_append(used,val);end if;
    exit;
   end if;
  end loop;
  if not handled then ok:=val<>'' and exists(select 1 from regexp_split_to_table(expected,'[|]') as alt(v) where public.bw_practice_normal(v)=val);end if;
  if ok then points:=points+1;end if;
  marks:=marks||jsonb_build_array(jsonb_build_object('number',i,'correct',ok,'expected',expected));
 end loop;
 return jsonb_build_object('score',points,'total',n,'marks',marks);
end$$;
revoke all on function public.bw_practice_material(text,uuid),public.bw_practice_review(text,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.bw_practice_material(text,uuid),public.bw_practice_review(text,uuid,integer,jsonb) to anon,authenticated;
commit;
