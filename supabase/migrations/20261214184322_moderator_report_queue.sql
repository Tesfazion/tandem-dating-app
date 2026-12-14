create table public.moderation_report_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  moderator_id uuid not null references auth.users(id) on delete restrict,
  decision text not null check (decision in ('triaged', 'dismissed')),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
alter table public.moderation_report_actions enable row level security;
revoke all on public.moderation_report_actions from public, anon, authenticated;
create index moderation_report_actions_report_created_idx
  on public.moderation_report_actions (report_id, created_at desc);

create or replace function private.get_moderation_reports()
returns table (
  report_id uuid,
  reporter_id uuid,
  subject_id uuid,
  reason text,
  details text,
  status public.report_status,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_moderator() then raise exception 'Moderator access required'; end if;
  return query
    select r.id, r.reporter_id, r.subject_id, r.reason, r.details, r.status, r.created_at
    from public.reports r
    where r.status in ('open', 'triaged')
    order by r.created_at asc;
end;
$$;

create or replace function private.review_member_report(
  p_report_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  moderator uuid := auth.uid();
  updated_report uuid;
begin
  if moderator is null or not private.is_moderator() then raise exception 'Moderator access required'; end if;
  if p_decision is null or p_decision not in ('triaged', 'dismissed') then
    raise exception 'Decision must be triaged or dismissed';
  end if;
  if p_note is not null and char_length(p_note) > 1000 then raise exception 'Note is too long'; end if;

  update public.reports
  set status = p_decision::public.report_status
  where id = p_report_id and status in ('open', 'triaged')
  returning id into updated_report;
  if updated_report is null then raise exception 'Open report not found'; end if;

  insert into public.moderation_report_actions (report_id, moderator_id, decision, note)
  values (updated_report, moderator, p_decision, nullif(trim(p_note), ''));
end;
$$;

revoke all on function private.get_moderation_reports() from public, anon;
revoke all on function private.review_member_report(uuid, text, text) from public, anon;
grant execute on function private.get_moderation_reports() to authenticated;
grant execute on function private.review_member_report(uuid, text, text) to authenticated;

create or replace function public.get_moderation_reports()
returns table (
  report_id uuid,
  reporter_id uuid,
  subject_id uuid,
  reason text,
  details text,
  status public.report_status,
  created_at timestamptz
)
language sql
security invoker
set search_path = ''
as $$ select * from private.get_moderation_reports(); $$;

create or replace function public.review_member_report(
  p_report_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.review_member_report(p_report_id, p_decision, p_note); $$;

revoke all on function public.get_moderation_reports() from public, anon;
revoke all on function public.review_member_report(uuid, text, text) from public, anon;
grant execute on function public.get_moderation_reports() to authenticated;
grant execute on function public.review_member_report(uuid, text, text) to authenticated;
