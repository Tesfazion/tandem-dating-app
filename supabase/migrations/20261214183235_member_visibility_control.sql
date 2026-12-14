alter table public.members
  add column visibility_paused boolean not null default false;

create or replace function private.set_profile_visibility(p_visible boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_member uuid := auth.uid();
begin
  if current_member is null then raise exception 'Authentication required'; end if;
  if p_visible is null then raise exception 'Choose whether your profile should be visible'; end if;

  if p_visible and not exists (
    select 1 from public.members m
    join public.profiles p on p.member_id = m.id
    join auth.users u on u.id = m.id
    where m.id = current_member and m.is_complete and p.is_complete
      and m.deleted_at is null and u.email_confirmed_at is not null
      and exists (
        select 1 from public.profile_media pm
        where pm.member_id = m.id and pm.review_status = 'approved'
      )
  ) then raise exception 'Your completed profile needs an approved photo before it can be shown'; end if;

  update public.members
  set visibility_paused = not p_visible,
      is_discoverable = p_visible,
      updated_at = now()
  where id = current_member and deleted_at is null;

  update public.profiles
  set is_discoverable = p_visible,
      updated_at = now()
  where member_id = current_member and is_complete;
end;
$$;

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
  update public.members m
  set is_complete = true,
      is_discoverable = not m.visibility_paused and exists (
        select 1 from public.profile_media pm
        where pm.member_id = current_member and pm.review_status = 'approved'
      ),
      updated_at = now()
  where m.id = current_member and m.deleted_at is null;
  update public.profiles p
  set is_complete = true,
      is_discoverable = (select m.is_discoverable from public.members m where m.id = current_member),
      updated_at = now()
  where p.member_id = current_member;
end;
$$;

revoke all on function private.complete_member_profile() from public, anon;
grant execute on function private.complete_member_profile() to authenticated;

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
  target_discoverable boolean := false;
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

  select coalesce(
    m.is_complete and p.is_complete and not m.visibility_paused
      and m.deleted_at is null and u.email_confirmed_at is not null
      and exists (
        select 1 from public.profile_media pm
        where pm.member_id = target_member and pm.review_status = 'approved'
      ), false
  ) into target_discoverable
  from public.members m
  join public.profiles p on p.member_id = m.id
  join auth.users u on u.id = m.id
  where m.id = target_member
  for update of m;

  update public.members
  set is_discoverable = target_discoverable,
      updated_at = now()
  where id = target_member;

  update public.profiles
  set is_discoverable = target_discoverable,
      updated_at = now()
  where member_id = target_member;
end;
$$;

revoke all on function private.set_profile_visibility(boolean) from public, anon;
grant execute on function private.set_profile_visibility(boolean) to authenticated;
revoke all on function private.review_profile_media(uuid, text) from public, anon;
grant execute on function private.review_profile_media(uuid, text) to authenticated;

create or replace function public.set_profile_visibility(p_visible boolean)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.set_profile_visibility(p_visible); $$;
revoke all on function public.set_profile_visibility(boolean) from public, anon;
grant execute on function public.set_profile_visibility(boolean) to authenticated;

create or replace function public.review_profile_media(p_media_id uuid, p_decision text)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.review_profile_media(p_media_id, p_decision); $$;
revoke all on function public.review_profile_media(uuid, text) from public, anon;
grant execute on function public.review_profile_media(uuid, text) to authenticated;
