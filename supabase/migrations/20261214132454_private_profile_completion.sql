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

revoke all on function private.complete_member_profile() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.complete_member_profile() to authenticated;

create or replace function public.complete_member_profile()
returns void language plpgsql security invoker set search_path = '' as $$
begin
  perform private.complete_member_profile();
end;
$$;
revoke all on function public.complete_member_profile() from public, anon;
grant execute on function public.complete_member_profile() to authenticated;
