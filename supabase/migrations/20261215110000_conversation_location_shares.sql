create table public.conversation_location_shares (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.members(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 minutes'),
  check (expires_at > created_at and expires_at <= created_at + interval '15 minutes')
);

create index conversation_location_shares_expiry_idx
  on public.conversation_location_shares (expires_at);
create index conversation_location_shares_conversation_idx
  on public.conversation_location_shares (conversation_id, created_at);

alter table public.conversation_location_shares enable row level security;
alter table public.conversation_location_shares force row level security;

create policy location_shares_read_conversation_member
  on public.conversation_location_shares for select to authenticated
  using (expires_at > now() and private.is_conversation_member(conversation_id));
create policy location_shares_revoke_sender
  on public.conversation_location_shares for delete to authenticated
  using (sender_id = (select auth.uid()) and private.is_conversation_member(conversation_id));

revoke all on public.conversation_location_shares from public, anon, authenticated;
grant select, delete on public.conversation_location_shares to authenticated;

create or replace function public.share_conversation_location(
  p_conversation_id uuid,
  p_latitude double precision,
  p_longitude double precision
)
returns setof public.conversation_location_shares
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_latitude is null or p_longitude is null
    or p_latitude not between -90 and 90
    or p_longitude not between -180 and 180 then
    raise exception 'Invalid coordinates' using errcode = '22023';
  end if;

  if not private.is_conversation_member(p_conversation_id) then
    raise exception 'Active conversation required' using errcode = '42501';
  end if;

  return query
    insert into public.conversation_location_shares (
      conversation_id, sender_id, latitude, longitude
    )
    values (p_conversation_id, (select auth.uid()), p_latitude, p_longitude)
    returning *;
end;
$$;

revoke all on function public.share_conversation_location(uuid, double precision, double precision) from public, anon;
grant execute on function public.share_conversation_location(uuid, double precision, double precision) to authenticated;

alter table public.conversation_location_shares replica identity full;
alter publication supabase_realtime add table public.conversation_location_shares;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'tandem-expire-conversation-location-shares',
  '* * * * *',
  'delete from public.conversation_location_shares where expires_at <= now()'
);
