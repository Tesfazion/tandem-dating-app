create table public.unmatches (
  member_low uuid not null references public.members(id) on delete cascade,
  member_high uuid not null references public.members(id) on delete cascade,
  ended_by uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_low, member_high),
  check (member_low < member_high),
  check (ended_by in (member_low, member_high))
);
alter table public.unmatches enable row level security;
create policy unmatches_read_participant on public.unmatches for select to authenticated
using ((select auth.uid()) in (member_low, member_high));
create policy unmatches_insert_participant on public.unmatches for insert to authenticated
with check (ended_by = (select auth.uid()) and (select auth.uid()) in (member_low, member_high));
grant select, insert on public.unmatches to authenticated;

drop policy matches_read_participant on public.matches;
create policy matches_read_participant on public.matches for select to authenticated
using ((select auth.uid()) in (member_low, member_high)
  and not exists (select 1 from public.unmatches u where u.member_low = public.matches.member_low and u.member_high = public.matches.member_high));

create or replace function private.is_conversation_member(target_conversation uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversations c
    join public.matches m on m.id = c.match_id
    where c.id = target_conversation
      and auth.uid() in (m.member_low, m.member_high)
      and not exists (select 1 from public.blocks b where (b.blocker_id = m.member_low and b.blocked_id = m.member_high) or (b.blocker_id = m.member_high and b.blocked_id = m.member_low))
      and not exists (select 1 from public.unmatches u where u.member_low = m.member_low and u.member_high = m.member_high)
  );
$$;
