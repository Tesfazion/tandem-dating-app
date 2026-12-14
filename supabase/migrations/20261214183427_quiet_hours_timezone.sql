alter table public.member_preferences
  add column quiet_hours_timezone text not null default 'UTC'
  check (char_length(quiet_hours_timezone) between 1 and 64);
