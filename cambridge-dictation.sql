-- Standalone Listening practice. No changes to papers, vocabulary gates,
-- submissions, review obligations or the tables that calculate scores.
create schema bw_dictation;
revoke all on schema bw_dictation from public, anon, authenticated;

create table bw_dictation.practice (
  roster_id uuid not null references public.bw_class_roster(id) on delete cascade,
  assignment_id uuid not null references public.bw_practice_assignments(id) on delete cascade,
  part int not null check (part between 0 and 3),
  edition text not null,
  attempt int not null check (attempt > 0),
  total int not null check (total > 0),
  done int not null default 0 check (done between 0 and total),
  updated_at timestamptz not null default now(),
  primary key (roster_id, assignment_id, part, edition, attempt)
);
create index dictation_by_part on bw_dictation.practice(assignment_id,part);
alter table bw_dictation.practice enable row level security;
revoke all on bw_dictation.practice from public, anon, authenticated;

-- Adjacent questions sometimes use the same passage of the recording.
-- Keep its original boundaries and keep identical words spoken at different times.
create function bw_dictation.lines(review jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_agg(jsonb_build_array(t0,t1,words) order by t0,t1,words)
  from (
    select (v->>0)::numeric t0, max((v->>1)::numeric) t1, btrim(v->>2) words
    from jsonb_each(review) j cross join lateral jsonb_array_elements(j.value->'dictation_lines') v
    group by 1,3
  ) cues
$$;

create function bw_dictation.words(s text) returns text
language sql immutable set search_path = '' as $$
  select trim(regexp_replace(replace(translate(lower(coalesce(s,'')),'é’‘','e'),'''',''),'[^a-z0-9]+',' ','g'))
$$;

-- Only this narrow entry point may read the private cue library. Teacher preview
-- uses the existing administrator role. Students use their device identity, never
-- a roster_id supplied by the client. Check the active class on every action.
create function bw_dictation.run(p_code text,p_action text,p_assignment uuid,p_section int,p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $fn$
declare
  rid uuid; cid uuid; a public.bw_practice_assignments; p bw_dictation.practice;
  sec jsonb; cues jsonb; n int; ed text; result jsonb; line text;
  typed text; expected text; want text[]; got text[]; j int:=1; k int:=1;
begin
  if p_action='teacher' then
    if auth.uid() is null or not exists(select from public.ev_admins where user_id=auth.uid()) then
      raise exception 'Chỉ giáo viên được xem tiến độ lớp.' using errcode='42501';
    end if;
  else
    rid:=(public.bw_writing_identity(p_code)).roster_id;
    select r.class_id into cid from public.bw_class_roster r
    join public.bw_classes c on c.id=r.class_id and c.active where r.id=rid and r.active;
    if cid is null then raise exception 'Lớp hoặc hồ sơ không hoạt động.' using errcode='42501'; end if;
    if p_action='summary' then
      return (select coalesce(jsonb_agg(to_jsonb(z)),'[]') from (
        select distinct on (d.assignment_id,d.part) d.assignment_id,d.part,d.attempt,d.done,d.total
        from bw_dictation.practice d
        join public.bw_practice_assignments b on b.id=d.assignment_id and b.class_id=cid and b.published
        where d.roster_id=rid and b.skill='listening' and b.sections->d.part->>'edition'=d.edition
        order by d.assignment_id,d.part,d.attempt desc
      ) z);
    end if;
  end if;
  if p_section is null or p_section not between 0 and 3 then raise exception 'Chọn đúng Part.'; end if;
  select b.* into a from public.bw_practice_assignments b
    join public.bw_classes c on c.id=b.class_id and c.active
    join bw_material.cambridge_text t on t.edition=b.sections->0->>'edition' and t.title=b.title and t.skill=b.skill
    where b.id=p_assignment and b.skill='listening' and b.published
      and (p_action='teacher' or b.class_id=cid);
  if not found then raise exception 'Bài nghe chưa được mở cho lớp.' using errcode='42501'; end if;
  sec:=a.sections->p_section;
  ed:=sec->>'edition';
  select bw_dictation.lines(u.review) into cues from bw_material.cam_units u where u.edition=ed and u.live;
  n:=jsonb_array_length(cues);
  if coalesce(n,0)=0 or coalesce(sec->>'audio','') not like 'https://ieltsxuanphi.edu.vn/%' then
    raise exception 'Part này chưa có đủ đoạn nghe.';
  end if;
  if p_action='teacher' then
    return jsonb_build_object('audio',sec->>'audio','lines',cues,'roster',(
      select coalesce(jsonb_agg(jsonb_build_object('name',r.name,'done',d.done,'attempt',d.attempt) order by r.name),'[]')
      from public.bw_class_roster r left join lateral (
        select x.done,x.attempt from bw_dictation.practice x where x.roster_id=r.id
          and x.assignment_id=a.id and x.part=p_section and x.edition=ed order by x.attempt desc limit 1
      ) d on true where r.class_id=a.class_id and r.active));
  end if;

  -- A cursor is per Part, student, edition and attempt. Serialization also covers two
  -- devices opening the first line at the same time. Retakes preserve previous rows.
  if p_action='open' then
    insert into bw_dictation.practice(roster_id,assignment_id,part,edition,attempt,total)
      values (rid,a.id,p_section,ed,1,n) on conflict do nothing;
  end if;
  select d.* into p from bw_dictation.practice d where d.assignment_id=a.id and d.roster_id=rid
    and d.part=p_section and d.edition=ed order by d.attempt desc limit 1 for update;
  if not found or p.total<>n or (p_action<>'open' and
    (ed is distinct from p_data->>'edition' or p.attempt is distinct from (p_data->>'attempt')::int)) then
    raise exception 'Phiên luyện đã thay đổi. Em mở lại Part này nhé.';
  end if;
  if p_action='repeat' then
    if p.done<>n then raise exception 'Hãy hoàn thành Part trước khi luyện lại.'; end if;
    insert into bw_dictation.practice(roster_id,assignment_id,part,edition,attempt,total)
      values (rid,a.id,p_section,ed,p.attempt+1,n) returning * into p;
  end if;
  if p_action in ('open','repeat') then
    -- No test keys, question mapping or future words in the student payload.
    select jsonb_agg(case when i<=p.done then v else v-2 end order by i) into result
      from jsonb_array_elements(cues) with ordinality z(v,i);
    return jsonb_build_object('lines',result,'audio',sec->>'audio','done',p.done,
      'attempt',p.attempt,'edition',ed);
  end if;
  if p_action is null or p_action not in ('hint','check') or length(coalesce(p_data->>'text',''))>500
    or p.done>=n or p.done is distinct from (p_data->>'index')::int then
    raise exception 'Hãy tải lại để tiếp tục đúng câu đang chép.';
  end if;
  line:=cues->p.done->>2;
  expected:=bw_dictation.words(line);
  typed:=bw_dictation.words(p_data->>'text');
  if expected='' then raise exception 'Đoạn nghe thiếu lời chép.'; end if;
  if p_action='hint' then
    want:=string_to_array(expected,' '); got:=string_to_array(typed,' ');
    while want[j]=got[j] loop j:=j+1; end loop;
    if j>cardinality(want) then
      return jsonb_build_object('message',case when typed=expected then 'Em bấm Enter để kiểm tra nhé.' else 'Em đang gõ thừa từ.' end);
    end if;
    while k<=length(want[j]) and substr(want[j],k,1)=substr(got[j],k,1) loop k:=k+1; end loop;
    if k>length(want[j]) then return jsonb_build_object('message','Từ thứ '||j||' có ký tự thừa.'); end if;
    return jsonb_build_object('word',j,'offset',k,'letter',substr(want[j],k,1));
  end if;
  if expected<>typed then return jsonb_build_object('correct',false,'line',line); end if;
  update bw_dictation.practice d set done=d.done+1,updated_at=now()
    where d.roster_id=rid and d.assignment_id=a.id and d.part=p_section and d.edition=ed and d.attempt=p.attempt
    returning * into p;
  return jsonb_build_object('correct',true,'done',p.done,'line',line);
end $fn$;

create function public.bw_cam_dictation(p_code text,p_action text,p_assignment uuid default null,
  p_section int default null,p_data jsonb default '{}') returns jsonb
language sql security invoker set search_path = '' as $$
  select bw_dictation.run(p_code,p_action,p_assignment,p_section,p_data)
$$;
revoke all on all functions in schema bw_dictation from public, anon, authenticated;
revoke all on function public.bw_cam_dictation(text,text,uuid,int,jsonb) from public, anon, authenticated;
grant usage on schema bw_dictation to anon, authenticated;
grant execute on function bw_dictation.run(text,text,uuid,int,jsonb) to anon, authenticated;
grant execute on function public.bw_cam_dictation(text,text,uuid,int,jsonb) to anon, authenticated;
