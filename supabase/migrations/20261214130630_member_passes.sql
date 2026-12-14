create table public.member_passes (
  member_id uuid not null references public.members(id) on delete cascade,
  passed_member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, passed_member_id),
  check (member_id <> passed_member_id)
);
alter table public.member_passes enable row level security;
create policy member_passes_owner on public.member_passes for all to authenticated
using (member_id = (select auth.uid())) with check (member_id = (select auth.uid()));
grant select, insert, delete on public.member_passes to authenticated;
