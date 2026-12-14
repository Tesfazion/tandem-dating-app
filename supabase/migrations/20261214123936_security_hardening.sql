-- Keep security helpers out of the PostgREST-exposed public schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_conversation_member(target_conversation uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversations c
    join public.matches m on m.id = c.match_id
    where c.id = target_conversation
      and auth.uid() in (m.member_low, m.member_high)
      and not exists (
        select 1 from public.blocks b
        where (b.blocker_id = m.member_low and b.blocked_id = m.member_high)
           or (b.blocker_id = m.member_high and b.blocked_id = m.member_low)
      )
  );
$$;
revoke all on function private.is_conversation_member(uuid) from public, anon;
grant execute on function private.is_conversation_member(uuid) to authenticated;

drop policy conversations_read_member on public.conversations;
drop policy messages_read_member on public.messages;
drop policy messages_send_member on public.messages;
create policy conversations_read_member on public.conversations for select to authenticated
using (private.is_conversation_member(id));
create policy messages_read_member on public.messages for select to authenticated
using (private.is_conversation_member(conversation_id));
create policy messages_send_member on public.messages for insert to authenticated
with check (sender_id = (select auth.uid()) and private.is_conversation_member(conversation_id));

drop function public.is_conversation_member(uuid);

-- Existing project utility: retain automatic RLS enabling but prevent API roles
-- from invoking the event-trigger function directly as RPC.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- ID columns remain tied to auth.uid() by RLS while upsert conflict handling
-- needs these no-op updates. New members cannot self-enable discovery.
grant update (id) on public.members to authenticated;
grant update (member_id) on public.profiles to authenticated;
