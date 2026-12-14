-- Keep the view security-invoker and put visibility flags on the same RLS
-- protected profile row. This avoids granting cross-account reads of private
-- member birth dates just to build discovery results.
alter table public.profiles
  add column is_complete boolean not null default false,
  add column is_discoverable boolean not null default false;

drop policy profiles_read_discoverable on public.profiles;
create policy profiles_read_discoverable on public.profiles for select to authenticated
using ((member_id = (select auth.uid()) or (is_complete and is_discoverable))
  and not exists (select 1 from public.blocks b where (b.blocker_id = (select auth.uid()) and b.blocked_id = member_id) or (b.blocked_id = (select auth.uid()) and b.blocker_id = member_id)));

create or replace view public.discoverable_profiles
with (security_invoker = true) as
select p.member_id, p.display_name, p.city, p.bio, p.gender, p.interests,
       p.prompts, p.photo_keys, null::integer as age
from public.profiles p
where p.is_complete and p.is_discoverable;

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
  update public.profiles set is_complete = true, updated_at = now()
  where member_id = current_member;
end;
$$;
