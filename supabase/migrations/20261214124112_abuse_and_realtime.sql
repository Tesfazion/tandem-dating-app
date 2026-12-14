-- Lightweight database throttles. Add edge/API rate limits and moderation review
-- before accepting launch traffic; DB limits are a second line of defense.
create or replace function private.enforce_interaction_rate_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  activity_count integer;
  window_start timestamptz;
  max_count integer;
  actor_column text;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 0));

  if tg_table_name = 'messages' then
    window_start := now() - interval '1 minute'; max_count := 12; actor_column := 'sender_id';
    select count(*) into activity_count from public.messages where sender_id = actor and created_at >= window_start;
  elsif tg_table_name = 'likes' then
    window_start := now() - interval '1 hour'; max_count := 40; actor_column := 'from_member';
    select count(*) into activity_count from public.likes where from_member = actor and created_at >= window_start;
  elsif tg_table_name = 'reports' then
    window_start := now() - interval '1 day'; max_count := 5; actor_column := 'reporter_id';
    select count(*) into activity_count from public.reports where reporter_id = actor and created_at >= window_start;
  else
    raise exception 'Rate limit is not configured for this operation';
  end if;

  if activity_count >= max_count then raise exception 'Rate limit reached; try again later'; end if;
  if actor_column = 'sender_id' and new.sender_id <> actor then raise exception 'Sender must match the signed-in account'; end if;
  if actor_column = 'from_member' and new.from_member <> actor then raise exception 'Like must belong to the signed-in account'; end if;
  if actor_column = 'reporter_id' and new.reporter_id <> actor then raise exception 'Report must belong to the signed-in account'; end if;
  return new;
end;
$$;
revoke all on function private.enforce_interaction_rate_limit() from public, anon, authenticated;

create trigger messages_rate_limit before insert on public.messages
for each row execute function private.enforce_interaction_rate_limit();
create trigger likes_rate_limit before insert on public.likes
for each row execute function private.enforce_interaction_rate_limit();
create trigger reports_rate_limit before insert on public.reports
for each row execute function private.enforce_interaction_rate_limit();

alter publication supabase_realtime add table public.messages;
