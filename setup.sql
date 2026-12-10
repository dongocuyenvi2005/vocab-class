-- Vocab Class: run once in Supabase SQL Editor.
-- Reuses the existing teacher login, but all English data lives in separate tables.
begin;

create table public.ev_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
insert into public.ev_admins(user_id)
values ('c4026827-519b-4f01-83f5-ec14989785b4'::uuid);

create table public.ev_decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.ev_words (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.ev_decks(id) on delete cascade,
  english text not null check (char_length(btrim(english)) between 1 and 250),
  meaning text not null check (char_length(btrim(meaning)) between 1 and 500),
  ipa text not null default '' check (char_length(ipa)<=150),
  created_at timestamptz not null default now()
);
create unique index ev_words_unique on public.ev_words(deck_id, lower(btrim(english)));
create index ev_words_deck on public.ev_words(deck_id,created_at);
create table public.ev_sessions (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.ev_decks(id) on delete restrict,
  student_name text not null,
  student_key text not null,
  study_date date not null,
  started_at timestamptz not null default now(),
  quiz jsonb,
  score integer check (score between 0 and 15),
  submitted_at timestamptz,
  check ((score is null) = (submitted_at is null))
);
create index ev_sessions_report on public.ev_sessions(study_date, deck_id, student_key, started_at);
alter table public.ev_admins enable row level security;
alter table public.ev_decks enable row level security;
alter table public.ev_words enable row level security;
alter table public.ev_sessions enable row level security;

revoke all on public.ev_admins, public.ev_decks, public.ev_words, public.ev_sessions from public, anon, authenticated;
grant select on public.ev_admins to authenticated;
grant select on public.ev_decks, public.ev_words to anon, authenticated;
grant insert,update,delete on public.ev_words to authenticated;
grant insert,update on public.ev_decks to authenticated;
-- Results are not directly writable/readable by students.
grant select(id,deck_id,student_name,student_key,study_date,started_at,score,submitted_at)
  on public.ev_sessions to authenticated;

create policy ev_own_admin on public.ev_admins for select to authenticated
using (user_id = (select auth.uid()));
create policy ev_public_decks on public.ev_decks for select to anon,authenticated
using (published);
create policy ev_teacher_decks on public.ev_decks for all to authenticated
using (exists (select 1 from public.ev_admins where user_id=(select auth.uid())))
with check (exists (select 1 from public.ev_admins where user_id=(select auth.uid())));
create policy ev_public_words on public.ev_words for select to anon,authenticated
using (exists (select 1 from public.ev_decks d where d.id=deck_id and d.published));
create policy ev_teacher_words on public.ev_words for all to authenticated
using (exists (select 1 from public.ev_admins where user_id=(select auth.uid())))
with check (exists (select 1 from public.ev_admins where user_id=(select auth.uid())));
create policy ev_teacher_results on public.ev_sessions for select to authenticated
using (exists (select 1 from public.ev_admins where user_id=(select auth.uid())));

-- A learner gets a fresh, unguessable session ID; direct table writes are denied.
create function public.ev_start(p_deck uuid, p_name text)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  n text := btrim(regexp_replace(coalesce(p_name,''), '\s+', ' ', 'g'));
  sid uuid;
  wc integer;
  mc integer;
begin
  if char_length(n) < 2 or char_length(n) > 100 then
    raise exception 'Tên phải có 2–100 ký tự.';
  end if;
  if not exists(select 1 from public.ev_decks where id=p_deck and published) then
    raise exception 'Bộ từ chưa được mở.';
  end if;
  select count(*), count(distinct lower(btrim(meaning))) into wc,mc
    from public.ev_words where deck_id=p_deck;
  if wc < 15 or mc < 4 then raise exception 'Cần ít nhất 15 từ và 4 nghĩa khác nhau.'; end if;
  insert into public.ev_sessions(deck_id,student_name,student_key,study_date)
  values(p_deck,n,lower(n),(now() at time zone 'Asia/Ho_Chi_Minh')::date)
  returning id into sid;
  return sid;
end;
$$;

-- The correct answer is kept server-side. One quiz per session; reload-safe at RPC level.
create function public.ev_quiz(p_session uuid)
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
    for w in select english, meaning from public.ev_words where deck_id=s.deck_id order by random() limit 15 loop
      en := case when i%2=0 then english_first else not english_first end;
      target := case when en then w.meaning else w.english end;
      select array_agg(z.val) into choices from (
        select v.val from (
          select distinct on (lower(btrim(t.val))) t.val from (
            select case when en then ew.meaning else ew.english end as val
            from public.ev_words ew where ew.deck_id=s.deck_id
            and (en or lower(btrim(ew.meaning))<>lower(btrim(w.meaning)))
          ) t where lower(btrim(t.val))<>lower(btrim(target))
          order by lower(btrim(t.val)), t.val
        ) v order by random() limit 3
      ) z;
      if coalesce(array_length(choices,1),0)<>3 then
        raise exception 'Bộ từ không đủ đáp án khác nhau.';
      end if;
      select array_agg(a.val order by random()) into shuffled
        from unnest(array_append(choices,target)) a(val);
      correct_index := array_position(shuffled,target)-1;
      qs := qs || jsonb_build_array(jsonb_build_object(
        'prompt',case when en then w.english else w.meaning end,
        'direction',case when en then 'en-vi' else 'vi-en' end,
        'options',to_jsonb(shuffled),'correct',correct_index));
      i := i+1;
    end loop;
    if i<>15 then raise exception 'Bộ từ cần ít nhất 15 từ.'; end if;
    update public.ev_sessions set quiz=qs where id=p_session;
  else
    qs := s.quiz;
  end if;
  select jsonb_agg(e.q-'correct' order by e.ord) into public_qs
  from jsonb_array_elements(qs) with ordinality e(q,ord);
  return public_qs;
end;
$$;

create function public.ev_submit(p_session uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  s public.ev_sessions%rowtype;
  i integer;
  points integer:=0;
  k integer;
  review jsonb:='[]'::jsonb;
begin
  select * into s from public.ev_sessions where id=p_session for update;
  if not found then raise exception 'Không tìm thấy lượt học.'; end if;
  if s.quiz is null then raise exception 'Chưa tạo bài kiểm tra.'; end if;
  if s.score is not null then
    return jsonb_build_object('score',s.score,'passed',s.score>=10,'already_submitted',true);
  end if;
  if s.started_at < now()-interval '1 day' then raise exception 'Lượt học hết hạn.'; end if;
  if p_answers is null or jsonb_typeof(p_answers)<>'array' then raise exception 'Đáp án không hợp lệ.'; end if;
  if jsonb_array_length(p_answers)<>15 then raise exception 'Phải trả lời đủ 15 câu.'; end if;
  for i in 0..14 loop
    if jsonb_typeof(p_answers->i)<>'number' or (p_answers->>i) not in ('0','1','2','3') then
      raise exception 'Đáp án không hợp lệ.';
    end if;
    k := (s.quiz->i->>'correct')::integer;
    if (p_answers->>i)::integer=k then points:=points+1; end if;
    review:=review || jsonb_build_array(jsonb_build_object(
      'correct',k,'chosen',(p_answers->>i)::integer));
  end loop;
  update public.ev_sessions set score=points,submitted_at=now() where id=p_session;
  return jsonb_build_object('score',points,'passed',points>=10,'review',review);
end;
$$;

revoke all on function public.ev_start(uuid,text) from public,anon,authenticated;
revoke all on function public.ev_quiz(uuid) from public,anon,authenticated;
revoke all on function public.ev_submit(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.ev_start(uuid,text) to anon,authenticated;
grant execute on function public.ev_quiz(uuid) to anon,authenticated;
grant execute on function public.ev_submit(uuid,jsonb) to anon,authenticated;
commit;
