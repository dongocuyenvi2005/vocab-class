-- Remove a student from the current roster without destroying learning history.
begin;
alter table public.bw_class_roster add column if not exists archived_at timestamptz;
alter table public.bw_class_roster drop constraint if exists bw_roster_archive_inactive;
alter table public.bw_class_roster add constraint bw_roster_archive_inactive check (archived_at is null or not active);
commit;
