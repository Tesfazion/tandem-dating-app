-- Tandem core schema. Apply only after reviewing against the approved launch region,
-- retention policy, age assurance, and moderation operations.
create extension if not exists pgcrypto;

create type public.relationship_intent as enum ('long_term', 'long_term_open', 'short_term_open', 'friendship', 'figuring_out');
create type public.report_status as enum ('open', 'triaged', 'actioned', 'dismissed');

-- Authentication identity is managed by Supabase Auth. This row contains only
-- account settings and is never exposed through the public profile view.
create table public.members (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  birth_date date not null,
  intent public.relationship_intent not null,
  is_complete boolean not null default false,
  is_discoverable boolean not null default false,
  hidden_age boolean not null default false,
  deleted_at timestamptz
);

create table public.profiles (
  member_id uuid primary key references public.members(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  city text not null check (char_length(city) between 1 and 100),
  bio text not null default '' check (char_length(bio) <= 500),
  gender text not null check (char_length(gender) between 1 and 40),
  interests text[] not null default '{}',
  prompts jsonb not null default '[]'::jsonb,
  photo_keys text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.likes (
  id uuid primary key default gen_random_uuid(),
  from_member uuid not null references public.members(id) on delete cascade,
  to_member uuid not null references public.members(id) on delete cascade,
  prompt_index smallint,
  comment text check (comment is null or char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  unique(from_member, to_member),
  check (from_member <> to_member)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  member_low uuid not null references public.members(id) on delete cascade,
  member_high uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(member_low, member_high),
  check (member_low < member_high)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null unique references public.matches(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.members(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table public.blocks (
  blocker_id uuid not null references public.members(id) on delete cascade,
  blocked_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.members(id) on delete cascade,
  subject_id uuid not null references public.members(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 80),
  details text check (details is null or char_length(details) <= 4000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  check (reporter_id <> subject_id)
);

create index likes_to_member_created on public.likes(to_member, created_at desc);
create index messages_conversation_created on public.messages(conversation_id, created_at);
create index reports_status_created on public.reports(status, created_at);

-- Return only complete, discoverable profiles. Age is calculated server-side;
-- exact birth dates and hidden ages are not exposed by this view.
create view public.discoverable_profiles
with (security_invoker = true) as
select p.member_id, p.display_name, p.city, p.bio, p.gender, p.interests,
       p.prompts, p.photo_keys,
       case when m.hidden_age then null
            else extract(year from age(current_date, m.birth_date))::int end as age
from public.profiles p
join public.members m on m.id = p.member_id
where m.is_complete and m.is_discoverable and m.deleted_at is null;

create or replace function public.create_mutual_match()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  low_id uuid;
  high_id uuid;
  new_match_id uuid;
begin
  if exists (
    select 1 from public.likes l
    where l.from_member = new.to_member and l.to_member = new.from_member
  ) and not exists (
    select 1 from public.blocks b
    where (b.blocker_id = new.from_member and b.blocked_id = new.to_member)
       or (b.blocker_id = new.to_member and b.blocked_id = new.from_member)
  ) then
    low_id := least(new.from_member, new.to_member);
    high_id := greatest(new.from_member, new.to_member);
    insert into public.matches(member_low, member_high)
    values (low_id, high_id)
    on conflict (member_low, member_high) do nothing
    returning id into new_match_id;
    if new_match_id is not null then
      insert into public.conversations(match_id) values (new_match_id);
    end if;
  end if;
  return new;
end;
$$;

create trigger likes_create_mutual_match
after insert on public.likes
for each row execute function public.create_mutual_match();

create or replace function public.is_conversation_member(target_conversation uuid)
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

alter table public.members enable row level security;
alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

create policy members_read_self on public.members for select to authenticated using (id = (select auth.uid()));
create policy members_insert_self on public.members for insert to authenticated with check (id = (select auth.uid()));
create policy members_update_self on public.members for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy profiles_read_discoverable on public.profiles for select to authenticated
using (exists (select 1 from public.members m where m.id = member_id and m.is_complete and m.is_discoverable and m.deleted_at is null)
  and not exists (select 1 from public.blocks b where (b.blocker_id = (select auth.uid()) and b.blocked_id = member_id) or (b.blocked_id = (select auth.uid()) and b.blocker_id = member_id)));
create policy profiles_insert_self on public.profiles for insert to authenticated with check (member_id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using (member_id = (select auth.uid())) with check (member_id = (select auth.uid()));
create policy profiles_read_self on public.profiles for select to authenticated using (member_id = (select auth.uid()));

create policy likes_read_participant on public.likes for select to authenticated using (from_member = (select auth.uid()) or to_member = (select auth.uid()));
create policy likes_send_self on public.likes for insert to authenticated with check (from_member = (select auth.uid()) and from_member <> to_member
  and not exists (select 1 from public.blocks b where (b.blocker_id = from_member and b.blocked_id = to_member) or (b.blocker_id = to_member and b.blocked_id = from_member)));

create policy matches_read_participant on public.matches for select to authenticated using ((select auth.uid()) in (member_low, member_high));
create policy conversations_read_member on public.conversations for select to authenticated using (public.is_conversation_member(id));
create policy messages_read_member on public.messages for select to authenticated using (public.is_conversation_member(conversation_id));
create policy messages_send_member on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and public.is_conversation_member(conversation_id));
create policy blocks_read_owner on public.blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy blocks_insert_owner on public.blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy blocks_delete_owner on public.blocks for delete to authenticated using (blocker_id = (select auth.uid()));
create policy reports_submit_owner on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()) and reporter_id <> subject_id);
create policy reports_read_reporter on public.reports for select to authenticated using (reporter_id = (select auth.uid()));

-- Client roles cannot modify server-owned match/report moderation status or send
-- messages as another member. Admin workflows must use separate audited roles.
revoke all on public.matches, public.conversations from anon, authenticated;
grant select on public.matches, public.conversations to authenticated;
revoke all on public.members, public.profiles from anon, authenticated;
grant select on public.members, public.profiles to authenticated;
grant insert (id, birth_date, intent), update (birth_date, intent, hidden_age) on public.members to authenticated;
grant insert (member_id, display_name, city, bio, gender, interests, prompts, photo_keys),
  update (display_name, city, bio, gender, interests, prompts, photo_keys) on public.profiles to authenticated;
revoke all on public.likes, public.messages, public.reports from anon, authenticated;
grant select on public.likes, public.messages, public.reports to authenticated;
grant insert (from_member, to_member, prompt_index, comment) on public.likes to authenticated;
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;
grant insert (reporter_id, subject_id, reason, details) on public.reports to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select on public.discoverable_profiles to authenticated;

create or replace function public.prevent_birth_date_change_after_completion()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.is_complete and new.birth_date is distinct from old.birth_date then
    raise exception 'Birth date changes require a verified support process';
  end if;
  return new;
end;
$$;
create trigger members_birth_date_immutable_when_complete
before update on public.members
for each row execute function public.prevent_birth_date_change_after_completion();

create or replace function public.complete_member_profile()
returns void language plpgsql security definer set search_path = '' as $$
declare
  current_member uuid := auth.uid();
  member_birth_date date;
begin
  if current_member is null then raise exception 'Authentication required'; end if;
  select birth_date into member_birth_date from public.members where id = current_member;
  if member_birth_date is null or age(current_date, member_birth_date) < interval '21 years' then
    raise exception 'Member must satisfy the minimum age requirement';
  end if;
  if not exists (
    select 1 from public.profiles p where p.member_id = current_member
      and char_length(trim(p.display_name)) > 0 and char_length(trim(p.city)) > 0
      and cardinality(p.interests) >= 5
      and jsonb_typeof(p.prompts) = 'array' and jsonb_array_length(p.prompts) >= 3
  ) then raise exception 'Complete the required profile fields first'; end if;
  update public.members set is_complete = true, updated_at = now()
  where id = current_member and deleted_at is null;
end;
$$;
revoke all on function public.complete_member_profile() from public, anon;
grant execute on function public.complete_member_profile() to authenticated;
revoke all on function public.create_mutual_match() from public, anon, authenticated;
revoke all on function public.prevent_birth_date_change_after_completion() from public, anon, authenticated;
revoke all on function public.is_conversation_member(uuid) from public, anon;
grant execute on function public.is_conversation_member(uuid) to authenticated;
