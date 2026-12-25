create table if not exists public.bw_lis_units(
 unit_code text primary key, test_no integer not null check(test_no between 1 and 10), part_no integer not null check(part_no in(1,2)),
 topic text not null, vocab jsonb not null check(jsonb_array_length(vocab)>=10), review jsonb not null check(jsonb_array_length(review)=10),
 question_meta jsonb not null check(jsonb_array_length(question_meta)=10), page_count integer not null check(page_count>0), unique(test_no,part_no)
);
create table if not exists public.bw_lis_assets(
 unit_code text not null references public.bw_lis_units(unit_code) on delete cascade, kind text not null check(kind in('audio','page')), item_no int not null, chunk_no int not null, payload bytea not null, primary key(unit_code,kind,item_no,chunk_no)
);
create table if not exists public.bw_lis_assignments(assignment_id uuid primary key references public.bw_practice_assignments(id) on delete cascade, unit_code text not null references public.bw_lis_units(unit_code));
create table if not exists public.bw_lis_progress(
 assignment_id uuid not null references public.bw_lis_assignments(assignment_id) on delete cascade,
 roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
 seen integer[] not null default '{}', quiz jsonb, score integer check(score between 0 and 10), attempts integer not null default 0,
 passed_at timestamptz, updated_at timestamptz not null default now(), primary key(assignment_id,roster_id)
);
alter table public.bw_lis_units enable row level security;
alter table public.bw_lis_assets enable row level security;
alter table public.bw_lis_assignments enable row level security;
alter table public.bw_lis_progress enable row level security;
revoke all on public.bw_lis_units,public.bw_lis_assets,public.bw_lis_assignments,public.bw_lis_progress from anon,authenticated;
create or replace function public.bw_lis_context(p_code text,p_assignment uuid)
returns table(rid uuid,unit text) language plpgsql security definer set search_path='' as $$
declare s public.bw_writing_students%rowtype;
begin
 s:=public.bw_writing_identity(p_code);
 return query select r.id,l.unit_code from public.bw_lis_assignments l join public.bw_practice_assignments a on a.id=l.assignment_id
 join public.bw_class_roster r on r.id=s.roster_id and r.class_id=a.class_id and r.active join public.bw_classes c on c.id=r.class_id and c.active
 where a.id=p_assignment and a.published and a.skill='listening';
 if not found then raise exception 'Đề chưa được giao cho lớp.';end if;
end$$;
create or replace function public.bw_lis_start(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;u public.bw_lis_units%rowtype;p public.bw_lis_progress%rowtype;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 insert into public.bw_lis_progress(assignment_id,roster_id) values(p_assignment,ctx.rid) on conflict do nothing;
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('topic',u.topic,'test',u.test_no,'part',u.part_no,'vocab',u.vocab,'seen',p.seen,'score',p.score,'attempts',p.attempts,'passed',p.passed_at is not null,
 'quiz',case when p.passed_at is null and p.quiz is not null then (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(p.quiz) with ordinality q(x,ord)) else null end);
end$$;
create or replace function public.bw_lis_study(p_code text,p_assignment uuid,p_index integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record; n int; v int[];
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select jsonb_array_length(vocab) into n from public.bw_lis_units where unit_code=ctx.unit;
 if p_index is null or p_index not between 0 and n-1 then raise exception 'Từ vựng không hợp lệ.';end if;
 insert into public.bw_lis_progress(assignment_id,roster_id,seen) values(p_assignment,ctx.rid,array[p_index])
 on conflict(assignment_id,roster_id) do update set seen=case when p_index=any(bw_lis_progress.seen) then bw_lis_progress.seen else array_append(bw_lis_progress.seen,p_index) end,updated_at=now() returning seen into v;
 return to_jsonb(v);
end$$;
create or replace function public.bw_lis_quiz(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;v jsonb;n int;p public.bw_lis_progress%rowtype;i int;j int;opts int[];q jsonb:='[]';
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select vocab into v from public.bw_lis_units where unit_code=ctx.unit;n:=jsonb_array_length(v);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or cardinality(p.seen)<n then raise exception 'Học hết từ vựng trước.';end if;
 if p.passed_at is not null then raise exception 'Đã đạt bài khảo.';end if;
 if p.quiz is not null then return (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(p.quiz) with ordinality z(x,ord));end if;
 for i in select k from generate_series(0,n-1) k order by random() limit 10 loop
  select array_agg(k order by random()) into opts from (select i as k union all select k from (select k from generate_series(0,n-1) k where k<>i and v->k->>'meaning'<>v->i->>'meaning' order by random() limit 3) d) s;
  q:=q||jsonb_build_array(jsonb_build_object('word',v->i->>'word','options',(select jsonb_agg(v->k->>'meaning' order by ord) from unnest(opts) with ordinality a(k,ord)),'correct',array_position(opts,i)-1));
 end loop;
 update public.bw_lis_progress set quiz=q,updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return (select jsonb_agg(x-'correct' order by ord) from jsonb_array_elements(q) with ordinality z(x,ord));
end$$;
create or replace function public.bw_lis_quiz_submit(p_code text,p_assignment uuid,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;p public.bw_lis_progress%rowtype;i int;points int:=0;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or p.quiz is null or p.passed_at is not null then raise exception 'Bài khảo không hoạt động.';end if;
 if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>10 then raise exception 'Trả lời đủ 10 câu.';end if;
 for i in 0..9 loop
 if jsonb_typeof(p_answers->i) is distinct from 'number' or (p_answers->>i) !~ '^[0-3]$' then raise exception 'Trả lời đủ 10 câu.';end if;
 if p_answers->i=p.quiz->i->'correct' then points:=points+1;end if;
 end loop;
 update public.bw_lis_progress set quiz=null,score=points,attempts=attempts+1,passed_at=case when points>=8 then now() else null end,updated_at=now() where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('score',points,'passed',points>=8);
end$$;
create or replace function public.bw_lis_material(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;u public.bw_lis_units%rowtype;t public.bw_practice_attempts%rowtype;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 if not exists(select 1 from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid and passed_at is not null) then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 select * into t from public.bw_practice_attempts where assignment_id=p_assignment and roster_id=ctx.rid;
 return jsonb_build_object('topic',u.topic,'part',u.part_no,'questions',u.question_meta,'page_count',u.page_count,'answers',t.answers,'submitted_at',t.submitted_at,'audio_chunks',(select count(*) from public.bw_lis_assets where unit_code=ctx.unit and kind='audio' and item_no=1));
end$$;
create or replace function public.bw_lis_asset(p_code text,p_assignment uuid,p_kind text,p_item int,p_chunk int)
returns text language plpgsql security definer set search_path='' as $$
declare ctx record;out text;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 if not exists(select 1 from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid and passed_at is not null) then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 select encode(payload,'base64') into out from public.bw_lis_assets where unit_code=ctx.unit and kind=p_kind and item_no=p_item and chunk_no=p_chunk;
 if not found then raise exception 'Không tìm thấy tệp.';end if;return out;
end$$;
create or replace function public.bw_lis_review(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;u public.bw_lis_units%rowtype;rep jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 return rep||jsonb_build_object('part',u.part_no,'topic',u.topic,'review',(select coalesce(jsonb_agg(u.review->((m->>'number')::integer-1) order by (m->>'number')::integer),'[]'::jsonb) from jsonb_array_elements(rep->'report'->'marks') m where m->>'status' in ('wrong','blank')));
end$$;
create or replace function public.bw_lis_teacher_progress(p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.ev_admins where user_id=(select auth.uid())) then raise exception 'Chỉ giáo viên.' using errcode='42501';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('roster_id',p.roster_id,'seen',cardinality(p.seen),'total',jsonb_array_length(u.vocab),'score',p.score,'attempts',p.attempts,'passed',p.passed_at is not null)) from public.bw_lis_progress p join public.bw_lis_assignments a using(assignment_id) join public.bw_lis_units u using(unit_code) where p.assignment_id=p_assignment),'[]');
end$$;
create or replace function public.bw_lis_attempt_guard()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.bw_lis_assignments where assignment_id=new.assignment_id) then
 if tg_table_name='bw_practice_section_attempts' then raise exception 'Hãy làm bài qua luồng Listening bắt buộc.';end if;
 if not exists(select 1 from public.bw_lis_progress where assignment_id=new.assignment_id and roster_id=new.roster_id and passed_at is not null) then raise exception 'Hãy học từ và đạt bài khảo trước.';end if;
 end if;return new;
end$$;
create trigger bw_lis_attempt_guard before insert on public.bw_practice_attempts for each row execute function public.bw_lis_attempt_guard();
create trigger bw_lis_section_guard before insert or update on public.bw_practice_section_attempts for each row execute function public.bw_lis_attempt_guard();
revoke all on function public.bw_lis_context(text,uuid),public.bw_lis_attempt_guard() from public,anon,authenticated;
revoke all on function public.bw_lis_start(text,uuid),public.bw_lis_study(text,uuid,int),public.bw_lis_quiz(text,uuid),public.bw_lis_quiz_submit(text,uuid,jsonb),public.bw_lis_material(text,uuid),public.bw_lis_asset(text,uuid,text,int,int),public.bw_lis_review(text,uuid),public.bw_lis_teacher_progress(uuid) from public;
grant execute on function public.bw_lis_start(text,uuid),public.bw_lis_study(text,uuid,int),public.bw_lis_quiz(text,uuid),public.bw_lis_quiz_submit(text,uuid,jsonb),public.bw_lis_material(text,uuid),public.bw_lis_asset(text,uuid,text,int,int),public.bw_lis_review(text,uuid) to anon,authenticated;
grant execute on function public.bw_lis_teacher_progress(uuid) to authenticated;
