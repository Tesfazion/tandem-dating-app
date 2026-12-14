alter table public.profile_media
  add column reviewed_by uuid references auth.users(id) on delete set null;

create or replace function private.complete_member_profile()
returns void language plpgsql security definer set search_path = '' as $$
declare
  current_member uuid := auth.uid();
  member_birth_date date;
begin
  if current_member is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from auth.users u where u.id = current_member and u.email_confirmed_at is not null) then
    raise exception 'Confirm your email before completing your profile';
  end if;
  if not exists (
    select 1 from public.member_consents c
    where c.member_id = current_member and c.document_version = 'preview-2026-12'
      and c.withdrawn_at is null
      and c.consent_type in ('age_declaration', 'community_guidelines')
    group by c.member_id
    having count(distinct c.consent_type) = 2
  ) then raise exception 'Confirm the age declaration and community guidelines first'; end if;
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

create or replace view public.discoverable_profiles
with (security_invoker = true) as
select p.member_id, p.display_name, p.city, p.bio, p.gender, p.interests,
       p.prompts,
       coalesce(array_agg(pm.object_key) filter (where pm.review_status = 'approved'), '{}'::text[]) as photo_keys,
       null::integer as age
from public.profiles p
left join public.profile_media pm on pm.member_id = p.member_id
where p.is_complete and p.is_discoverable
group by p.member_id, p.display_name, p.city, p.bio, p.gender, p.interests, p.prompts;

create index profile_media_review_queue_idx
  on public.profile_media (created_at)
  where review_status = 'pending';

create or replace function private.is_moderator()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' in ('moderator', 'admin'), false);
$$;

revoke all on function private.is_moderator() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_moderator() to authenticated;

create or replace function private.get_pending_profile_media()
returns table (media_id uuid, member_id uuid, object_key text, uploaded_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_moderator() then raise exception 'Moderator access required'; end if;
  return query
    select pm.id, pm.member_id, pm.object_key, pm.created_at
    from public.profile_media pm
    join public.members m on m.id = pm.member_id
    where pm.review_status = 'pending'
      and m.deleted_at is null
    order by pm.created_at asc;
end;
$$;

create or replace function private.review_profile_media(
  p_media_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  reviewer uuid := auth.uid();
  target_member uuid;
begin
  if reviewer is null or not private.is_moderator() then
    raise exception 'Moderator access required';
  end if;
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected';
  end if;

  update public.profile_media
  set review_status = p_decision::public.media_review_status,
      reviewed_at = now(),
      reviewed_by = reviewer
  where id = p_media_id and review_status = 'pending'
  returning member_id into target_member;

  if target_member is null then raise exception 'Pending photo not found'; end if;

  update public.profiles p
  set is_discoverable = p.is_complete
    and exists (
      select 1 from public.members m
      join auth.users u on u.id = m.id
      where m.id = target_member
        and m.is_complete
        and m.deleted_at is null
        and u.email_confirmed_at is not null
    )
    and exists (
      select 1 from public.profile_media pm
      where pm.member_id = target_member
        and pm.review_status = 'approved'
    )
  where p.member_id = target_member;
end;
$$;

revoke all on function private.get_pending_profile_media() from public, anon;
revoke all on function private.review_profile_media(uuid, text) from public, anon;
grant execute on function private.get_pending_profile_media() to authenticated;
grant execute on function private.review_profile_media(uuid, text) to authenticated;

create or replace function public.get_pending_profile_media()
returns table (media_id uuid, member_id uuid, object_key text, uploaded_at timestamptz)
language sql
security invoker
set search_path = ''
as $$
  select * from private.get_pending_profile_media();
$$;

create or replace function public.review_profile_media(p_media_id uuid, p_decision text)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.review_profile_media(p_media_id, p_decision);
$$;

revoke all on function public.get_pending_profile_media() from public, anon;
revoke all on function public.review_profile_media(uuid, text) from public, anon;
grant execute on function public.get_pending_profile_media() to authenticated;
grant execute on function public.review_profile_media(uuid, text) to authenticated;

create policy profile_photo_moderator_pending_read on storage.objects
for select to authenticated
using (
  bucket_id = 'profile-photos'
  and private.is_moderator()
  and exists (
    select 1 from public.profile_media pm
    where pm.object_key = name and pm.review_status = 'pending'
  )
);
