-- Bandwing Writing: encrypted recordings. Only teachers may upload.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('bw-writing-voice','bw-writing-voice',false,16777216,array['application/octet-stream'])
on conflict(id) do nothing;
do $$ begin
 if not exists(select 1 from storage.buckets where id='bw-writing-voice' and not public) then
  raise exception 'Expected private bucket';
 end if;
end $$;
create policy bw_voice_upload on storage.objects for insert to authenticated
with check (bucket_id='bw-writing-voice' and exists(select 1 from public.ev_admins where user_id=(select auth.uid())));
-- Only encrypted bytes, never a listing. Each clip has an independent key
-- kept with the submission and never sent to Storage.
create policy bw_voice_download on storage.objects for select to anon,authenticated
using (bucket_id='bw-writing-voice' and storage.allow_only_operation('storage.object.get_authenticated'));
create policy bw_voice_manage on storage.objects for select to authenticated
using (bucket_id='bw-writing-voice' and exists(select 1 from public.ev_admins where user_id=(select auth.uid())));
create policy bw_voice_discard on storage.objects for delete to authenticated
using (bucket_id='bw-writing-voice' and owner_id=(select auth.uid())::text and exists(select 1 from public.ev_admins where user_id=(select auth.uid())));
create or replace function public.bw_voice_ready() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.ev_admins where user_id=(select auth.uid())) and exists(select 1 from storage.buckets where id='bw-writing-voice' and not public)
$$;
revoke all on function public.bw_voice_ready() from public, anon;
grant execute on function public.bw_voice_ready() to authenticated;
commit;
