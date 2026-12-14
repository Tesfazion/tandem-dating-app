create policy messages_mark_received on public.messages for update to authenticated
using (sender_id <> (select auth.uid()) and private.is_conversation_member(conversation_id))
with check (sender_id <> (select auth.uid()) and private.is_conversation_member(conversation_id));
grant update (read_at) on public.messages to authenticated;

create or replace function private.touch_conversation_after_message()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;
revoke all on function private.touch_conversation_after_message() from public, anon, authenticated;
create trigger messages_touch_conversation
after insert on public.messages
for each row execute function private.touch_conversation_after_message();
