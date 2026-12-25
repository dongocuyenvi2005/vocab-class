create or replace function public.bw_lis_quiz(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare ctx record;v jsonb;n int;p public.bw_lis_progress%rowtype;i int;opts int[];q jsonb:='[]';kinds text[];kind text;field text;pos int:=0;item jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select vocab into v from public.bw_lis_units where unit_code=ctx.unit;n:=jsonb_array_length(v);
 select * into p from public.bw_lis_progress where assignment_id=p_assignment and roster_id=ctx.rid for update;
 if not found or cardinality(p.seen)<n then raise exception 'Học hết từ vựng trước.';end if;
 if p.passed_at is not null then raise exception 'Đã đạt bài khảo.';end if;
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
end $fn$;

create or replace function public.bw_lis_evidence_index(rep jsonb,local_n integer)
returns integer language plpgsql immutable set search_path='' as $fn$
declare m jsonb;g text;lo int;hi int;keys text[];idx int;missing int[]:='{}';
begin
 select x into m from jsonb_array_elements(rep->'report'->'marks') x where (x->>'number')::integer=local_n;
 g:=m->>'group';
 if g is null then return local_n;end if;
 lo:=split_part(g,'–',1)::integer;hi:=split_part(g,'–',2)::integer;
 keys:=string_to_array(m->>'expected',', ');
 if cardinality(keys)<>hi-lo+1 then return local_n;end if;
 for idx in lo..hi loop
  if not exists(select 1 from jsonb_array_elements(rep->'report'->'marks') x where (x->>'number')::integer between lo and hi and x->>'status'='correct' and public.bw_practice_normal(x->>'answer')=public.bw_practice_normal(keys[idx-lo+1])) then missing:=array_append(missing,idx);end if;
 end loop;
 if cardinality(missing)=1 then return missing[1];end if;
 return local_n;
end $fn$;
revoke all on function public.bw_lis_evidence_index(jsonb,integer) from public,anon,authenticated;

create or replace function public.bw_lis_review(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare ctx record;u public.bw_lis_units%rowtype;rep jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 return rep||jsonb_build_object('part',u.part_no,'topic',u.topic,'review',(select coalesce(jsonb_agg(jsonb_set(u.review->(public.bw_lis_evidence_index(rep,(m->>'number')::integer)-1),'{number}',to_jsonb((m->>'number')::integer+(u.part_no-1)*10)) order by (m->>'number')::integer),'[]'::jsonb) from jsonb_array_elements(rep->'report'->'marks') m where m->>'status' in ('wrong','blank')));
end $fn$;

create or replace function public.bw_lis_clip(p_code text,p_assignment uuid,p_number integer)
returns text language plpgsql security definer set search_path='' as $fn$
declare ctx record;u public.bw_lis_units%rowtype;rep jsonb;local_n integer;c jsonb;b0 integer;b1 integer;first_chunk integer;last_chunk integer;data bytea;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 local_n:=p_number-(u.part_no-1)*10;
 if local_n not between 1 and 10 then raise exception 'Câu hỏi không hợp lệ.';end if;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 if rep->>'submitted_at' is null or not exists(select 1 from jsonb_array_elements(rep->'report'->'marks') m where (m->>'number')::integer=local_n and m->>'status' in ('wrong','blank')) then raise exception 'Chỉ nghe dẫn chứng câu sai hoặc bỏ trống sau khi nộp.';end if;
 c:=u.review->(public.bw_lis_evidence_index(rep,local_n)-1)->'clip';
 b0:=(c->>'byte_start')::integer;b1:=(c->>'byte_end')::integer;
 if b0 is null or b1 is null or b0<0 or b1<=b0 or b1-b0>250000 then raise exception 'Chưa có đoạn dẫn chứng.';end if;
 first_chunk:=b0/400000;last_chunk:=(b1-1)/400000;
 select substring(string_agg(payload,''::bytea order by chunk_no) from b0-first_chunk*400000+1 for b1-b0) into data
 from public.bw_lis_assets where unit_code=ctx.unit and kind='audio' and item_no=1 and chunk_no between first_chunk and last_chunk;
 if data is null or octet_length(data)<>b1-b0 then raise exception 'Thiếu dữ liệu audio.';end if;
 return encode(data,'base64');
end $fn$;
revoke all on function public.bw_lis_clip(text,uuid,integer) from public;
grant execute on function public.bw_lis_clip(text,uuid,integer) to anon,authenticated;
