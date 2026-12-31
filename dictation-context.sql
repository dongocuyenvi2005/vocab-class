-- Apply after dictation-translations.sql. No class or student data is stored here.
-- Part 1. Import corrections into this private table, leaving vi_cues as the
-- original dictionary. An unchanged meaning does not need a second row.
create table if not exists bw_dictation.vi_context (
  cue_id bytea primary key check (octet_length(cue_id)=32),
  meaning text not null check (length(btrim(meaning)) between 1 and 1500),
  by_time jsonb not null default '{}'::jsonb check (jsonb_typeof(by_time)='object')
);
alter table bw_dictation.vi_context enable row level security;
revoke all on table bw_dictation.vi_context from public, anon, authenticated;

-- Part 2. Enable after importing and checking all published cue text and timings.
-- Source text is always part of the lookup. The start time disambiguates identical
-- phrases spoken in separate contexts, even if a review clip has a different end.
create or replace function bw_dictation.vi_for(cue text, at_sec numeric) returns text
language sql stable security invoker set search_path='' as $fn$
  select coalesce(nullif(c.by_time->>trim_scale(at_sec)::text, ''), c.meaning, v.meaning)
  from bw_dictation.vi_cues v
  left join bw_dictation.vi_context c using (cue_id)
  where v.cue_id=sha256(convert_to(cue,'UTF8'))
$fn$;

create or replace function bw_dictation.vi_line(cue text) returns text
language sql stable strict security invoker set search_path='' as $fn$
  select bw_dictation.vi_for(cue,null)
$fn$;

create or replace function bw_dictation.vi_lines(cues jsonb) returns jsonb
language sql stable security invoker set search_path='' as $fn$
  select coalesce(jsonb_agg(bw_dictation.vi_for(v->>2,(v->>0)::numeric) order by ord),'[]'::jsonb)
  from jsonb_array_elements(cues) with ordinality z(v,ord)
  where v->>2 is not null
$fn$;
revoke all on function bw_dictation.vi_for(text,numeric), bw_dictation.vi_line(text),
  bw_dictation.vi_lines(jsonb) from public,anon,authenticated;

-- check advances the stored cursor first. Only ever return the just-completed
-- translation, using that same cue's time as on open, teacher view and review.
do $patch$
declare
  drill regprocedure := 'bw_dictation.run(text,text,uuid,integer,jsonb)'::regprocedure;
  src text := pg_get_functiondef(drill);
  before_change text := $anchor$'translation',bw_dictation.vi_line(line)$anchor$;
  after_change text := $anchor$'translation',bw_dictation.vi_for(line,(cues->(p.done-1)->>0)::numeric)$anchor$;
begin
  if strpos(src,after_change)>0 then return; end if;
  if src is null or cardinality(string_to_array(src,before_change))<>2
    or strpos(src,'set done=d.done+1')=0 or strpos(src,'returning * into p;')=0 then
    raise exception 'Review the current Dictation cursor before upgrading';
  end if;
  execute replace(src,before_change,after_change);
end $patch$;

-- For a reversible fallback, replace vi_for with the original lookup below.
-- Keep all overrides intact. Reapply Part 2 to turn them back on.
-- create or replace function bw_dictation.vi_for(cue text, at_sec numeric)
-- returns text language sql stable security invoker set search_path='' as $fallback$
--   select meaning from bw_dictation.vi_cues where cue_id=sha256(convert_to(cue,'UTF8'))
-- $fallback$;
