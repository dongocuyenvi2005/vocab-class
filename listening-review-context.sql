
-- Keep original answer evidence and return separate neighboring stored excerpts if no source transcript was matched.
create or replace function public.bw_lis_review(p_code text,p_assignment uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare ctx record;u public.bw_lis_units%rowtype;rep jsonb;first_n int;explanations jsonb;
begin
 select * into ctx from public.bw_lis_context(p_code,p_assignment);
 select * into u from public.bw_lis_units where unit_code=ctx.unit;
 rep:=public.bw_practice_get_report(p_code,p_assignment);
 first_n:=coalesce((u.question_meta->0->>'number')::int,(u.part_no-1)*10+1);
 select coalesce(jsonb_agg(
   jsonb_set(u.review->(ref.idx-1),'{number}',to_jsonb(first_n+ord::int-1)) ||
   case when u.skill='listening' and nullif(u.review->(ref.idx-1)->>'script_context','') is null then
    jsonb_build_object('context_nearby',coalesce((
      select jsonb_agg(jsonb_build_object('number',first_n+j::int-1,'evidence',v->>'evidence','clip',v->'clip') order by j)
      from jsonb_array_elements(u.review) with ordinality as nearby(v,j)
      where j between greatest(1,ref.idx-1) and least(jsonb_array_length(u.review),ref.idx+1)
        and j<>ref.idx and nullif(v->>'evidence','') is not null
    ),'[]'::jsonb))
   else '{}'::jsonb end order by ord),'[]'::jsonb)
 into explanations
 from jsonb_array_elements(rep->'report'->'marks') with ordinality z(m,ord)
 cross join lateral (select public.bw_lis_evidence_index(rep,ord::int) as idx) ref
 where m->>'status' in ('wrong','blank') or (u.question_meta->0->>'format') in ('reading','listening');
 return rep||jsonb_build_object('part',u.part_no,'first',first_n,'topic',u.topic,'review',explanations);
end $$;
