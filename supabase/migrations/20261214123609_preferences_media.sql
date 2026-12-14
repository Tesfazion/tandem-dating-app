-- Additional account controls and private media metadata. Moderation approval
-- remains an operator action; clients cannot mark media as approved.
create type public.media_review_status as enum ('pending', 'approved', 'rejected');

create table public.member_preferences (
  member_id uuid primary key references public.members(id) on delete cascade,
  notification_matches boolean not null default true,
  notification_messages boolean not null default true,
  notification_tips boolean not null default false,
  quiet_hours_start time,
  quiet_hours_end time,
  updated_at timestamptz not null default now(),
  check ((quiet_hours_start is null) = (quiet_hours_end is null))
);

create table public.member_consents (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  consent_type text not null check (consent_type in ('terms', 'privacy', 'community_guidelines', 'age_declaration')),
  document_version text not null check (char_length(document_version) between 1 and 40),
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create table public.profile_media (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  object_key text not null unique,
  review_status public.media_review_status not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique(member_id, object_key)
);

alter table public.member_preferences enable row level security;
alter table public.member_consents enable row level security;
alter table public.profile_media enable row level security;

create policy member_preferences_self on public.member_preferences for all to authenticated
using (member_id = (select auth.uid())) with check (member_id = (select auth.uid()));
create policy member_consents_read_self on public.member_consents for select to authenticated
using (member_id = (select auth.uid()));
create policy member_consents_insert_self on public.member_consents for insert to authenticated
with check (member_id = (select auth.uid()));
create policy profile_media_read_self_or_approved on public.profile_media for select to authenticated
using (member_id = (select auth.uid()) or (review_status = 'approved' and exists (
  select 1 from public.members m where m.id = member_id and m.is_discoverable and m.deleted_at is null
)));
create policy profile_media_insert_self on public.profile_media for insert to authenticated
with check (member_id = (select auth.uid()) and review_status = 'pending');
create policy profile_media_delete_self on public.profile_media for delete to authenticated
using (member_id = (select auth.uid()));

revoke all on public.member_preferences, public.member_consents, public.profile_media from anon, authenticated;
grant select, insert, update, delete on public.member_preferences to authenticated;
grant select, insert on public.member_consents to authenticated;
grant select, insert, delete on public.profile_media to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy profile_photo_upload_own_folder on storage.objects for insert to authenticated
with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy profile_photo_read_owner_or_approved on storage.objects for select to authenticated
using (bucket_id = 'profile-photos' and (
  (storage.foldername(name))[1] = (select auth.uid())::text
  or exists (
    select 1 from public.profile_media pm
    join public.members m on m.id = pm.member_id
    where pm.object_key = name and pm.review_status = 'approved'
      and m.is_discoverable and m.deleted_at is null
  )
));
create policy profile_photo_delete_owner on storage.objects for delete to authenticated
using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
