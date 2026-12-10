-- Run AFTER learning-upgrade.sql. Existing words and scores are preserved.
begin;
alter table public.ev_words add column if not exists synonyms text not null default '' check (char_length(synonyms)<=500);
alter table public.ev_words add column if not exists antonyms text not null default '' check (char_length(antonyms)<=500);
create or replace function public.ev_normal_term(p_term text)
returns text language sql immutable set search_path='' as $$
  select btrim(regexp_replace(regexp_replace(lower(coalesce(p_term,'')),'\s*\([^)]*\)\s*$','','g'),'\s+',' ','g'));
$$;
create or replace function public.ev_synonym_conflict(e1 text,s1 text,e2 text,s2 text)
returns boolean language sql immutable set search_path='' as $$
  select exists (
    select 1 from regexp_split_to_table(coalesce(s1,''),'[,;|/~]') a(term)
    where public.ev_normal_term(a.term)<>'' and public.ev_normal_term(a.term)=public.ev_normal_term(e2)
  ) or exists (
    select 1 from regexp_split_to_table(coalesce(s2,''),'[,;|/~]') b(term)
    where public.ev_normal_term(b.term)<>'' and public.ev_normal_term(b.term)=public.ev_normal_term(e1)
  ) or exists (
    select 1 from regexp_split_to_table(coalesce(s1,''),'[,;|/~]') a(term)
    cross join regexp_split_to_table(coalesce(s2,''),'[,;|/~]') b(term)
    where public.ev_normal_term(a.term)<>'' and public.ev_normal_term(a.term)=public.ev_normal_term(b.term)
  );
$$;
revoke all on function public.ev_normal_term(text) from public,anon,authenticated;
revoke all on function public.ev_synonym_conflict(text,text,text,text) from public,anon,authenticated;

create or replace function public.ev_quiz(p_session uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  s public.ev_sessions%rowtype;
  w record;
  i integer := 0;
  english_first boolean := random() < 0.5;
  en boolean;
  target text;
  choices text[];
  shuffled text[];
  correct_index integer;
  qs jsonb := '[]'::jsonb;
  public_qs jsonb;
begin
  select * into s from public.ev_sessions where id=p_session for update;
  if not found then raise exception 'Không tìm thấy lượt học.'; end if;
  if s.score is not null then raise exception 'Lượt này đã nộp.'; end if;
  if s.started_at < now()-interval '1 day' then raise exception 'Lượt học hết hạn. Hãy bắt đầu lại.'; end if;
  if s.quiz is null then
    for w in select id, english, meaning, synonym_group, synonyms from public.ev_words where deck_id=s.deck_id order by random() loop
      en := case when i%2=0 then english_first else not english_first end;
      target := case when en then w.meaning else w.english end;
      select array_agg(z.val) into choices from (
        select v.val from (
          select distinct on (lower(btrim(t.val))) t.val from (
            select case when en then ew.meaning else ew.english end as val
            from public.ev_words ew where ew.deck_id=s.deck_id and ew.id<>w.id
            and not public.ev_meaning_conflict(w.english,w.meaning,w.synonym_group,ew.english,ew.meaning,ew.synonym_group)
            and not public.ev_synonym_conflict(w.english,w.synonyms,ew.english,ew.synonyms)
          ) t where lower(btrim(t.val))<>lower(btrim(target))
          order by lower(btrim(t.val)), t.val
        ) v order by random() limit 3
      ) z;
      if coalesce(array_length(choices,1),0)<>3 then
        continue;
      end if;
      select array_agg(a.val order by random()) into shuffled
        from unnest(array_append(choices,target)) a(val);
      correct_index := array_position(shuffled,target)-1;
      qs := qs || jsonb_build_array(jsonb_build_object(
        'prompt',case when en then w.english else w.meaning end,
        'direction',case when en then 'en-vi' else 'vi-en' end,
        'options',to_jsonb(shuffled),'correct',correct_index));
      i := i+1;
      exit when i=15;
    end loop;
    if i<>15 then raise exception 'Không đủ 15 câu có 4 đáp án phân biệt. Giáo viên cần thêm từ khác nghĩa vào bộ.'; end if;
    update public.ev_sessions set quiz=qs where id=p_session;
  else
    qs := s.quiz;
  end if;
  select jsonb_agg(e.q-'correct' order by e.ord) into public_qs
  from jsonb_array_elements(qs) with ordinality e(q,ord);
  return public_qs;
end;
$$;
revoke all on function public.ev_quiz(uuid) from public,anon,authenticated;
grant execute on function public.ev_quiz(uuid) to anon,authenticated;
commit;
