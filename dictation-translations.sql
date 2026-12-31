-- Private cue translations, populated from the published course recordings' text.
-- Import only digest -> Vietnamese pairs, never student input or account details.
-- Apply after dictation-spelling.sql. The app and its existing RPCs are unchanged
-- until the second stage is installed, after the translation coverage check.
create table if not exists bw_dictation.vi_cues (
  cue_id bytea primary key check (octet_length(cue_id)=32),
  meaning text not null check (length(btrim(meaning)) between 1 and 1500)
);
alter table bw_dictation.vi_cues enable row level security;
revoke all on table bw_dictation.vi_cues from public,anon,authenticated;

-- Source identity is exact, including punctuation and case. Updating a recording
-- can never silently show the translation of a different sentence at that index.
create or replace function bw_dictation.vi_line(cue text) returns text
language sql stable strict security invoker set search_path='' as $fn$
  select meaning from bw_dictation.vi_cues where cue_id=sha256(convert_to(cue,'UTF8'))
$fn$;

create or replace function bw_dictation.vi_lines(cues jsonb) returns jsonb
language sql stable security invoker set search_path='' as $fn$
  select coalesce(jsonb_agg(bw_dictation.vi_line(v->>2) order by ord),'[]'::jsonb)
  from jsonb_array_elements(cues) with ordinality z(v,ord)
  where v->>2 is not null
$fn$;

-- Review already includes source text after the test. Associate translations
-- only with required questions, retaining question numbers and the cue order.
create or replace function bw_dictation.annotate_review(p jsonb) returns jsonb
language plpgsql stable security invoker set search_path='' as $fn$
declare
  nums jsonb:=p#>'{dictation,numbers}'; translations jsonb;
begin
  if p#>>'{dictation,pending}' is distinct from 'true' or jsonb_typeof(nums) is distinct from 'array'
    then return p; end if;
  select jsonb_object_agg(e->>'number',bw_dictation.vi_lines(e->'dictation_lines'))
    into translations from jsonb_array_elements(p->'review') e
    where nums @> jsonb_build_array(e->'number') and jsonb_typeof(e->'dictation_lines')='array';
  if translations is null then return p; end if;
  return bw_dictation.attach_spelling(p)||jsonb_build_object('translations',translations);
end $fn$;

revoke all on function bw_dictation.vi_line(text),bw_dictation.vi_lines(jsonb),
 bw_dictation.annotate_review(jsonb) from public,anon,authenticated;

-- Stage 2. Free practice must never send future translations. In particular
-- the cursor advances before check() returns, so use the confirmed line itself,
-- not the next cue used by the spelling aid. Reuse the sanitized lines on open.
do $patch$
declare
  drill regprocedure:='bw_dictation.run(text,text,uuid,integer,jsonb)'::regprocedure;
  vol regprocedure:='public.bw_lis_review(text,uuid)'::regprocedure;
  cam regprocedure:='bw_material.cam_report(public.bw_practice_assignments,uuid,integer,text,jsonb,boolean)'::regprocedure;
  fn regprocedure; src text; old_value text; new_value text;
begin
  for fn,old_value,new_value in values
    (drill,$a$'lines',cues,'spellingByLine'$a$,
           $a$'lines',cues,'translations',bw_dictation.vi_lines(cues),'spellingByLine'$a$),
    (drill,$a$'lines',result,'audio',sec->>'audio'$a$,
           $a$'lines',result,'translations',bw_dictation.vi_lines(result),'audio',sec->>'audio'$a$),
    (drill,$a$'correct',true,'done',p.done,'line',line,'spelling'$a$,
           $a$'correct',true,'done',p.done,'line',line,'translation',bw_dictation.vi_line(line),'spelling'$a$),
    (vol,$a$return bw_dictation.attach_spelling($a$,$a$return bw_dictation.annotate_review($a$),
    (cam,$a$return bw_dictation.attach_spelling($a$,$a$return bw_dictation.annotate_review($a$)
  loop
    src:=pg_get_functiondef(fn);
    if strpos(src,new_value)>0 then continue; end if;
    if src is null or cardinality(string_to_array(src,old_value))<>2 then
      raise exception 'Unexpected Dictation implementation in %',fn;
    end if;
    execute replace(src,old_value,new_value);
  end loop;
end $patch$;
