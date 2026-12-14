create table public.member_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.members(id) on delete cascade,
  actor_id uuid not null references public.members(id) on delete cascade,
  kind text not null check (kind in ('match', 'message')),
  match_id uuid references public.matches(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (recipient_id <> actor_id),
  check ((kind = 'match' and match_id is not null and conversation_id is null)
      or (kind = 'message' and conversation_id is not null and match_id is null))
);
create index member_notifications_recipient_created on public.member_notifications(recipient_id, created_at desc);
create index member_notifications_actor on public.member_notifications(actor_id);
create index member_notifications_match on public.member_notifications(match_id);
create index member_notifications_conversation on public.member_notifications(conversation_id);
alter table public.member_notifications enable row level security;
create policy member_notifications_read_own on public.member_notifications for select to authenticated using (recipient_id = (select auth.uid()));
create policy member_notifications_mark_own on public.member_notifications for update to authenticated using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));
revoke all on public.member_notifications from anon, authenticated;
grant select on public.member_notifications to authenticated;
grant update (read_at) on public.member_notifications to authenticated;

create or replace function public.notify_match_participants()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.member_notifications(recipient_id, actor_id, kind, match_id)
  select recipient, actor, 'match', new.id
  from (values (new.member_low, new.member_high), (new.member_high, new.member_low)) as participants(recipient, actor)
  where coalesce((select p.notification_matches from public.member_preferences p where p.member_id = participants.recipient), true);
  return new;
end;
$$;
create trigger matches_notify_participants after insert on public.matches
for each row execute function public.notify_match_participants();

create or replace function public.notify_message_recipient()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  recipient uuid;
begin
  select case when m.member_low = new.sender_id then m.member_high else m.member_low end
    into recipient
  from public.conversations c join public.matches m on m.id = c.match_id
  where c.id = new.conversation_id and new.sender_id in (m.member_low, m.member_high);
  if recipient is not null and coalesce((select p.notification_messages from public.member_preferences p where p.member_id = recipient), true) then
    insert into public.member_notifications(recipient_id, actor_id, kind, conversation_id)
    values (recipient, new.sender_id, 'message', new.conversation_id);
  end if;
  return new;
end;
$$;
create trigger messages_notify_recipient after insert on public.messages
for each row execute function public.notify_message_recipient();
alter publication supabase_realtime add table public.member_notifications;
