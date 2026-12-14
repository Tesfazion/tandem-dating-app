-- Never return pending or rejected object keys through the public discovery view.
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

-- Require the preview declarations recorded by signup before enabling a profile.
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
