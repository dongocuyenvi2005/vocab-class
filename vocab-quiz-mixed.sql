
-- Mixed four-way vocabulary quiz. Existing cached quizzes and submitted scores remain unchanged.
create or replace function bw_study.ev_mixed_questions(p_deck uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 w public.ev_words%rowtype; candidate record; chosen text[];
 slots text[]; wanted text; kind text; fallback text;
 used uuid[]:='{}'; target text; prompt text; opts text[];
 qs jsonb:='[]'; picked boolean;
begin
 select array_agg(t order by random()) into slots from unnest(array[
 'en-vi','en-vi','en-vi','en-vi','vi-en','vi-en','vi-en','vi-en',
 'ipa-en','ipa-en','ipa-en','ipa-en','en-ipa','en-ipa','en-ipa']) t;
 foreach wanted in array slots loop
   picked:=false;
   fallback:=case when wanted='en-vi' then 'vi-en' else 'en-vi' end;
   foreach kind in array array[wanted,fallback,case when fallback='en-vi' then 'vi-en' else 'en-vi' end] loop
     for w in select * from public.ev_words e where e.deck_id=p_deck and not(e.id=any(used))
       and (kind not in ('ipa-en','en-ipa') or nullif(btrim(e.ipa),'') is not null)
       and (kind<>'ipa-en' or not exists(select 1 from public.ev_words h where h.deck_id=p_deck and h.id<>e.id and lower(btrim(h.ipa))=lower(btrim(e.ipa))))
       order by random() loop
       target:=case kind when 'en-vi' then w.meaning when 'en-ipa' then btrim(w.ipa) else w.english end;
       prompt:=case kind when 'vi-en' then w.meaning when 'ipa-en' then btrim(w.ipa) else w.english end;
       -- Shuffle within the deck first. Stop the expensive meaning and synonym
       -- checks as soon as we have three valid, distinct alternatives.
       opts:=array[target]; chosen:=array[lower(btrim(target))];
       for candidate in
         select ew.english,ew.meaning,ew.synonym_group,ew.synonyms,
           case kind when 'en-vi' then ew.meaning when 'en-ipa' then btrim(ew.ipa) else ew.english end as val
         from public.ev_words ew
         where ew.deck_id=p_deck and ew.id<>w.id
           and (kind not in ('ipa-en','en-ipa') or
             (nullif(btrim(ew.ipa),'') is not null and lower(btrim(ew.ipa))<>lower(btrim(w.ipa))))
         order by random()
       loop
         if nullif(btrim(candidate.val),'') is null or lower(btrim(candidate.val))=any(chosen) then continue; end if;
         if public.ev_meaning_conflict(w.english,w.meaning,w.synonym_group,candidate.english,candidate.meaning,candidate.synonym_group) is not false
           or public.ev_synonym_conflict(w.english,w.synonyms,candidate.english,candidate.synonyms) is not false then continue; end if;
         opts:=array_append(opts,candidate.val);
         chosen:=array_append(chosen,lower(btrim(candidate.val)));
         exit when cardinality(opts)=4;
       end loop;
       if cardinality(opts)<>4 then continue;end if;
       select array_agg(val order by random()) into opts from unnest(opts) val;
       qs:=qs||jsonb_build_array(jsonb_build_object('prompt',prompt,'direction',kind,'options',to_jsonb(opts),'correct',array_position(opts,target)-1));
       used:=array_append(used,w.id); picked:=true; exit;
     end loop;
     exit when picked;
   end loop;
   if not picked then raise exception 'Không đủ 15 câu có 4 lựa chọn phân biệt. Giáo viên cần thêm từ khác nghĩa vào bộ.'; end if;
 end loop;
 return qs;
end $$;
revoke all on function bw_study.ev_mixed_questions(uuid) from public,anon,authenticated;
create or replace function public.ev_quiz(p_session uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.ev_sessions%rowtype; qs jsonb; public_qs jsonb;
begin
 select * into s from public.ev_sessions where id=p_session for update;
 if not found then raise exception 'Không tìm thấy lượt học.'; end if;
 if s.score is not null then raise exception 'Lượt này đã nộp.'; end if;
 if s.started_at < now()-interval '1 day' then raise exception 'Lượt học hết hạn. Hãy bắt đầu lại.'; end if;
 if s.quiz is null then
   qs:=bw_study.ev_mixed_questions(s.deck_id);
   update public.ev_sessions set quiz=qs where id=p_session;
 else qs:=s.quiz; end if;
 select jsonb_agg(e.q-'correct' order by e.ord) into public_qs from jsonb_array_elements(qs) with ordinality e(q,ord);
 return public_qs;
end $$;
