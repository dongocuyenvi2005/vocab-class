-- Vocab Class v5. Run once in existing project; preserves data.
begin;
alter table public.ev_words add column if not exists synonym_group text not null default '' check (char_length(synonym_group)<=100);
alter table public.ev_sessions add column if not exists study_seconds integer check(study_seconds between 0 and 86400);
alter table public.ev_sessions add column if not exists quiz_seconds integer check(quiz_seconds between 0 and 86400);
grant select(study_seconds,quiz_seconds) on public.ev_sessions to authenticated;

-- Foreground-time estimates reported by the browser. Monotonic and bounded by session age.
create or replace function public.ev_save_time(p_session uuid,p_study integer,p_quiz integer)
returns void language plpgsql security definer set search_path='' as $$
declare
  s public.ev_sessions%rowtype;
  cap integer;
  a integer;
  b integer;
begin
  if p_session is null or p_study is null or p_quiz is null or p_study<0 or p_quiz<0 then
    raise exception 'Thời gian không hợp lệ.';
  end if;
  select * into s from public.ev_sessions where id=p_session for update;
  if not found then raise exception 'Không tìm thấy lượt học. Hãy bắt đầu lại.'; end if;
  if s.score is not null then return; end if;
  if s.started_at < now()-interval '1 day' then raise exception 'Lượt học hết hạn. Hãy bắt đầu lại.'; end if;
  cap := least(86400,greatest(0,floor(extract(epoch from now()-s.started_at))::integer+3));
  a := greatest(coalesce(s.study_seconds,0),least(p_study,cap));
  b := greatest(coalesce(s.quiz_seconds,0),least(p_quiz,cap));
  if a+b>cap then
    a:=greatest(coalesce(s.study_seconds,0),least(a,cap-coalesce(s.quiz_seconds,0)));
    b:=greatest(coalesce(s.quiz_seconds,0),least(b,cap-a));
  end if;
  update public.ev_sessions set study_seconds=a,quiz_seconds=b where id=p_session;
end;
$$;
revoke all on function public.ev_save_time(uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.ev_save_time(uuid,integer,integer) to anon,authenticated;

-- A conservative conflict detector. Manual labels are the strongest signal.
-- Common synonym clusters are exclusion groups, not assertions of exact equivalence.
create or replace function public.ev_common_group(p_word text)
returns text language sql immutable set search_path='' as $$
  select case btrim(regexp_replace(lower(p_word),'\s*\([^)]*\)\s*$','','g'))
    when 'famous' then 'fame' when 'renowned' then 'fame' when 'well-known' then 'fame'
    when 'well known' then 'fame' when 'prominent' then 'fame' when 'celebrated' then 'fame'
    when 'copy' then 'imitate' when 'imitate' then 'imitate' when 'mimic' then 'imitate'
    when 'infamous' then 'notoriety' when 'notorious' then 'notoriety'
    when 'honestly' then 'frankness' when 'frankly speaking' then 'frankness'
    when 'feature' then 'include' when 'include' then 'include' when 'have' then 'include'
    when 'star' then 'lead' when 'top the bill' then 'lead'
    when 'awesome' then 'excellent' when 'excellent' then 'excellent' when 'wonderful' then 'excellent'
    else '' end;
$$;
create or replace function public.ev_meaning_conflict(e1 text,m1 text,g1 text,e2 text,m2 text,g2 text)
returns boolean language sql immutable set search_path='' as $$
  select
    (btrim(g1)<>'' and lower(btrim(g1))=lower(btrim(g2)))
    or (public.ev_common_group(e1)<>'' and public.ev_common_group(e1)=public.ev_common_group(e2))
    or (lower(btrim(m1))=lower(btrim(m2)))
    or (btrim(regexp_replace(lower(e1),'\s*\([^)]*\)\s*$','','g')) =
        btrim(regexp_replace(lower(e2),'\s*\([^)]*\)\s*$','','g')))
    or exists(
      select 1 from regexp_split_to_table(lower(m1),'[[:space:][:punct:]]+') a(token)
      join regexp_split_to_table(lower(m2),'[[:space:][:punct:]]+') b(token) using(token)
      where char_length(a.token)>=2
        and a.token <> all(array['của','các','những','một','có','được','cho','với','trong','về','khi','để','là','và','hoặc','sự','việc','người','cái','này','đó','nào','rất','làm','bị','thì','không','thể','từ','lại','theo','đến','qua','như','trên','dưới','vào','ra','đi','ở','vì','do','mang','gây','nên','trở','thành'])
    );
$$;
revoke all on function public.ev_common_group(text) from public,anon,authenticated;
revoke all on function public.ev_meaning_conflict(text,text,text,text,text,text) from public,anon,authenticated;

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
    for w in select id, english, meaning, synonym_group from public.ev_words where deck_id=s.deck_id order by random() loop
      en := case when i%2=0 then english_first else not english_first end;
      target := case when en then w.meaning else w.english end;
      select array_agg(z.val) into choices from (
        select v.val from (
          select distinct on (lower(btrim(t.val))) t.val from (
            select case when en then ew.meaning else ew.english end as val
            from public.ev_words ew where ew.deck_id=s.deck_id and ew.id<>w.id
            and not public.ev_meaning_conflict(w.english,w.meaning,w.synonym_group,ew.english,ew.meaning,ew.synonym_group)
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
