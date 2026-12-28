-- Restrict Foundation to the existing IELTS 13 class (persistent UUID).
-- Do not delete runs, access grants, Writing tags or student records.
CREATE OR REPLACE FUNCTION bw_fdn.api(p_action text, p_code text, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 teacher boolean:=p_action in ('class','inspect','grade','unlock','preview');
 who uuid; cls uuid; rids uuid[]; slotname text; topic int; serial int; variant int;
 today date:=(now() at time zone 'Asia/Ho_Chi_Minh')::date;
 attempt bw_fdn.runs%rowtype; item bw_fdn.bank%rowtype; picked int[]; mark int; ix int; response text;
 student public.bw_writing_students%rowtype;
begin
 if p_action is null or jsonb_typeof(p_data) is distinct from 'object' or octet_length(p_data::text)>50000 then raise exception 'Yêu cầu không hợp lệ.';end if;
 if teacher then
   if auth.uid() is null or not exists(select 1 from public.ev_admins where user_id=auth.uid()) then raise exception 'Cần quyền giáo viên.' using errcode='42501';end if;
   cls:=(p_data->>'class')::uuid;
   if not exists(select 1 from public.bw_classes where id=cls) then raise exception 'Không tìm thấy lớp.';end if;
   if cls is distinct from 'ee1089d3-ad6a-44d3-9004-116e921c601a'::uuid then raise exception 'Foundation chỉ dành cho lớp IELTS 13.' using errcode='42501';end if;
   if p_action='class' then
     select array_agg(id) into rids from public.bw_class_roster where class_id=cls and active;
     return jsonb_build_object('roster',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'upto',coalesce(g.upto,0)) order by r.name)
       from public.bw_class_roster r left join bw_fdn.access g on g.rid=r.id where r.id=any(rids)),'[]'),
       'runs',bw_fdn.summary(rids),'tags',coalesce((select jsonb_agg(t) from bw_fdn.tags(rids) t),'[]'));
   elsif p_action='preview' then
     select array_agg(id order by num) into attempt.ids from bw_fdn.bank where form=(p_data->>'form')::int
       and (form=0 or unit=(p_data->>'unit')::int);
     attempt.finished:=now(); return bw_fdn.render(attempt);
   end if;
   select id into who from public.bw_class_roster where id=(p_data->>'rid')::uuid and class_id=cls and active;
   if who is null then raise exception 'Học sinh không thuộc lớp.';end if;
   if p_action='unlock' then
     insert into bw_fdn.access values(who,(p_data->>'upto')::int) on conflict(rid) do update set upto=excluded.upto;
     return 'true';
   end if;
 else
   student:=public.bw_writing_identity(p_code);
   select r.id,r.class_id into who,cls from public.bw_class_roster r join public.bw_classes c on r.class_id=c.id where r.id=student.roster_id and r.active and c.active;
   if who is null then raise exception 'Hồ sơ hoặc lớp đã bị ẩn.';end if;
   if cls is distinct from 'ee1089d3-ad6a-44d3-9004-116e921c601a'::uuid then raise exception 'Foundation chỉ dành cho lớp IELTS 13.' using errcode='42501';end if;
 end if;
 if p_action='home' then
   return jsonb_build_object('today',today,'runs',bw_fdn.summary(array[who]),'upto',coalesce((select upto from bw_fdn.access where rid=who),0),
    'tags',coalesce((select jsonb_agg(t order by t.dt desc) from bw_fdn.tags(array[who]) t),'[]'),
    'due',coalesce((select jsonb_agg(t order by t.d) from bw_fdn.due(who) t),'[]'));
 elsif p_action='start' then
   perform 1 from public.bw_class_roster where id=who for update;
   slotname:=p_data->>'slot';
   if slotname='daily' then slotname:='d:'||today;end if;
   select * into attempt from bw_fdn.runs where rid=who and slot=slotname order by seq desc limit 1;
   if found and (attempt.finished is null or (slotname !~ '^u([1-9]|10)$' and not (slotname='test' and exists(
      select 1 from bw_fdn.bank b where b.id=attempt.ids[1] and b.form=100
    ))) or coalesce((p_data->>'again')::boolean,false)=false) then
     return bw_fdn.render(attempt);
   end if;
   serial:=coalesce(attempt.seq,0)+1;
   if slotname='test' then
      select array_agg(id order by num) into picked from bw_fdn.bank where form=0;
   elsif slotname ~ '^u([1-9]|10)$' then
      topic:=substr(slotname,2)::int;
      if not exists(select 1 from bw_fdn.access where rid=who and upto>=topic) and not exists(
       select 1 from bw_fdn.runs where rid=who and finished is not null and
          ((topic=1 and slot='test') or (slot='u'||(topic-1) and passed))) then raise exception 'Hãy hoàn thành bài trước để mở Unit này.';end if;
      variant:=1+(serial-1)%2;
      select array_agg(id order by num) into picked from bw_fdn.bank where form=variant and unit=topic;
   elsif slotname='d:'||today then
     if not exists(select 1 from bw_fdn.runs where rid=who and finished is not null) then raise exception 'Hãy hoàn thành bài đầu vào.';end if;
     -- One seat per due unit, then recent errors and Writing tags. Rotate items not yet practised.
     with recent as (select * from bw_fdn.runs where rid=who and finished is not null order by finished desc limit 12),
     history as (select b.unit,b.id,r.grades[i]<>1 or r.checked ? ((i-1)::text) and r.checked->((i-1)::text)->>'score'<>'1' miss
       from recent r cross join lateral unnest(r.ids) with ordinality z(k,i) join bw_fdn.bank b on b.id=z.k where b.kind<>'free'),
     weights as (select unit,avg(miss::int) rate from history group by unit),
     pool as (select b.id,b.unit,d.d,coalesce(w.rate,0)+case when d.d is not null then 0.45 else 0 end+
       case when b.unit in (select case when t.topic=11 then 2 else t.topic end from bw_fdn.tags(array[who]) t where t.dt>=today-14) then 0.3 else 0 end+random()*0.4 weight,
       row_number() over (partition by b.unit order by exists(select 1 from history h where h.id=b.id),random()) rn
       from bw_fdn.bank b left join weights w on w.unit=b.unit left join bw_fdn.due(who) d on b.unit=d.u and d.d<=today
       where b.form in (1,2) and b.num<=15 and (b.unit<10 or exists(select 1 from bw_fdn.runs rr where rr.rid=who and rr.slot='u9' and rr.passed)))
     select array(select id from pool order by (d is not null and rn=1) desc,weight-0.15*rn desc limit 10) into picked;
   elsif slotname like 'w:%' then
     select t.topic into topic from bw_fdn.tags(array[who]) t where t.slot=slotname;
     if topic is null then raise exception 'Không tìm thấy bài ôn Writing.';end if;
     select array(select id from bw_fdn.bank where (topic=11 and form=3) or (unit=topic and form in (1,2) and num between 5 and 15) order by random() limit 5) into picked;
   else raise exception 'Bài học không hợp lệ.';end if;
   if coalesce(cardinality(picked),0)=0 then raise exception 'Chưa có câu hỏi.';end if;
   insert into bw_fdn.runs(rid,slot,seq,ids) values(who,slotname,serial,picked) returning * into attempt;
   return bw_fdn.render(attempt);
 end if;
 select * into attempt from bw_fdn.runs where rid=who and id=(p_data->>'id')::uuid for update;
 if not found then raise exception 'Không tìm thấy bài làm.';end if;
 if p_action in ('read','inspect') then return bw_fdn.render(attempt);end if;
 if (p_data->>'rev')::int is distinct from attempt.rev then raise exception 'Bài đã thay đổi trên thiết bị khác. Hãy tải lại trước khi tiếp tục.';end if;
 ix:=(p_data->>'pos')::int;
 if ix is null or ix<0 or ix>=cardinality(attempt.ids) then raise exception 'Vị trí câu không hợp lệ.';end if;
 if p_action='grade' then
   if attempt.finished is null or (p_data->>'score') is null or (p_data->>'score') not in ('0','1') then raise exception 'Không thể duyệt câu này.';end if;
   attempt.grades[ix+1]:=(p_data->>'score')::int;
   update bw_fdn.runs set grades=attempt.grades,notes=jsonb_set(notes,array[ix::text],to_jsonb(left(coalesce(p_data->>'note',''),800))),
      passed=bw_fdn.pass(attempt.grades),rev=rev+1 where id=attempt.id returning * into attempt;
   return bw_fdn.render(attempt);
 end if;
 if p_action not in ('save','check','submit') or attempt.finished is not null then raise exception 'Bài đã nộp hoặc thao tác không hợp lệ.';end if;
 if jsonb_typeof(p_data->'answers') is distinct from 'array' or jsonb_array_length(p_data->'answers')<>cardinality(attempt.ids)
   or exists(select 1 from jsonb_array_elements(p_data->'answers') a where jsonb_typeof(a)<>'string' or length(a#>>'{}')>500)
 then raise exception 'Kiểm tra câu trả lời, mỗi câu tối đa 500 ký tự.';end if;
 attempt.answers:=p_data->'answers';
 if p_action='check' then
   response:=attempt.answers->>ix;
   select * into item from bw_fdn.bank where id=attempt.ids[ix+1];
   if attempt.slot in ('test','u10') or item.kind='free' or btrim(response) in ('','?') then raise exception 'Câu này cần nộp bài trước khi xem kết quả.';end if;
   mark:=bw_fdn.score(item,response);
   if not (attempt.checked ? ix::text) then attempt.checked:=jsonb_set(attempt.checked,array[ix::text],jsonb_build_object('score',mark,'answer',response));end if;
 elsif p_action='submit' then
   if exists(select 1 from jsonb_array_elements_text(attempt.answers) with ordinality a(t,i) where btrim(t)='' or
     (attempt.slot like 'u%' and i>15 and (char_length(btrim(t))<3 or t !~ '[A-Za-z] +[A-Za-z]'))) then
     raise exception 'Hãy hoàn thiện từng câu. Phần viết tự do cần câu tiếng Anh.';end if;
   select array_agg(bw_fdn.score(b,attempt.answers->>(i::int-1)) order by i) into attempt.grades
     from unnest(attempt.ids) with ordinality x(k,i) join bw_fdn.bank b on b.id=x.k;
   attempt.finished:=now();attempt.passed:=bw_fdn.pass(attempt.grades);
 end if;
 update bw_fdn.runs set rev=rev+1,pos=ix,answers=attempt.answers,checked=attempt.checked,grades=attempt.grades,
   passed=attempt.passed,finished=attempt.finished,updated=now() where id=attempt.id returning * into attempt;
 if p_action='submit' then return bw_fdn.render(attempt);end if;
 return jsonb_build_object('rev',attempt.rev,'score',mark,'why',case when mark=1 then item.why else '' end);
end;$function$;
