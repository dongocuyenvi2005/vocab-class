alter table public.bw_lis_units
  add column volume_no integer not null default 3 check (volume_no > 0),
  drop constraint bw_lis_units_test_no_part_no_key,
  add constraint bw_lis_units_volume_test_part_key unique (volume_no, test_no, part_no);
