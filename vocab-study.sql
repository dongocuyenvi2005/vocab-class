-- Start a new class session in one transaction. Existing functions enforce
-- class membership, publication, word count, and hiding quiz answer keys.
create or replace function public.bw_class_study(p_code text,p_deck uuid,p_quiz boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 words jsonb; sid uuid; questions jsonb;
begin
 words:=public.bw_class_words(p_code,p_deck);
 sid:=public.bw_class_start(p_code,p_deck);
 if p_quiz then questions:=public.ev_quiz(sid); end if;
 return jsonb_build_object('session',sid,'words',words,'questions',questions);
end $$;
revoke all on function public.bw_class_study(text,uuid,boolean) from public;
grant execute on function public.bw_class_study(text,uuid,boolean) to anon,authenticated;
