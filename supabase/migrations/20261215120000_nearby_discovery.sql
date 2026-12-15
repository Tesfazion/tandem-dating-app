create table private.member_discovery_locations (
  member_id uuid primary key references public.members(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  check (expires_at > updated_at and expires_at <= updated_at + interval '24 hours')
);

create index member_discovery_locations_expiry_idx
  on private.member_discovery_locations (expires_at);

alter table private.member_discovery_locations enable row level security;
alter table private.member_discovery_locations force row level security;
revoke all on private.member_discovery_locations from public, anon, authenticated;

create or replace function public.set_my_discovery_location(
  p_latitude double precision,
  p_longitude double precision
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_member uuid := auth.uid();
begin
  if current_member is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_latitude is null or p_longitude is null
    or p_latitude not between -90 and 90
    or p_longitude not between -180 and 180 then
    raise exception 'Invalid coordinates' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.members m
    where m.id = current_member and m.is_complete and m.deleted_at is null
  ) then
    raise exception 'Complete profile required' using errcode = '42501';
  end if;

  insert into private.member_discovery_locations (member_id, latitude, longitude)
  values (current_member, p_latitude, p_longitude)
  on conflict (member_id) do update
    set latitude = excluded.latitude,
        longitude = excluded.longitude,
        updated_at = now(),
        expires_at = now() + interval '24 hours';
end;
$$;

create or replace function public.clear_my_discovery_location()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  delete from private.member_discovery_locations
  where member_id = (select auth.uid());
end;
$$;

create or replace function public.has_active_discovery_location()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_member uuid := auth.uid();
begin
  if current_member is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  return exists (
    select 1
    from private.member_discovery_locations l
    where l.member_id = current_member and l.expires_at > now()
  );
end;
$$;

create or replace function public.discover_nearby_profiles(p_radius_km integer default 50)
returns table (
  member_id uuid,
  display_name text,
  city text,
  bio text,
  gender text,
  interests text[],
  prompts jsonb,
  photo_keys text[],
  age integer,
  distance_km integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_member uuid := auth.uid();
begin
  if current_member is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_radius_km is null or p_radius_km < 1 or p_radius_km > 100 then
    raise exception 'Radius must be between 1 and 100 km' using errcode = '22023';
  end if;

  return query
    with origin as (
      select l.latitude, l.longitude
      from private.member_discovery_locations l
      where l.member_id = current_member and l.expires_at > now()
    ),
    candidates as (
      select
        p.member_id,
        p.display_name,
        p.city,
        p.bio,
        p.gender,
        p.interests,
        p.prompts,
        p.photo_keys,
        case
          when m.hidden_age then null
          else extract(year from age(current_date, m.birth_date))::integer
        end as age,
        6371 * 2 * asin(sqrt(least(
          1.0::double precision,
          greatest(
            0.0::double precision,
            power(sin(radians(l.latitude - o.latitude) / 2), 2)
            + cos(radians(o.latitude)) * cos(radians(l.latitude))
              * power(sin(radians(l.longitude - o.longitude) / 2), 2)
          )
        ))) as raw_distance_km
      from public.profiles p
      join public.members m on m.id = p.member_id
      join private.member_discovery_locations l
        on l.member_id = p.member_id and l.expires_at > now()
      cross join origin o
      where p.member_id <> current_member
        and p.is_complete and p.is_discoverable
        and m.is_complete and m.is_discoverable and m.deleted_at is null
        and not exists (
          select 1 from public.blocks b
          where (b.blocker_id = current_member and b.blocked_id = p.member_id)
             or (b.blocker_id = p.member_id and b.blocked_id = current_member)
        )
    )
    select
      c.member_id,
      c.display_name,
      c.city,
      c.bio,
      c.gender,
      c.interests,
      c.prompts,
      c.photo_keys,
      c.age,
      greatest(1, round(c.raw_distance_km)::integer)
    from candidates c
    where c.raw_distance_km <= p_radius_km
    order by c.raw_distance_km, c.member_id;
end;
$$;

revoke all on function public.set_my_discovery_location(double precision, double precision) from public, anon;
revoke all on function public.clear_my_discovery_location() from public, anon;
revoke all on function public.has_active_discovery_location() from public, anon;
revoke all on function public.discover_nearby_profiles(integer) from public, anon;
grant execute on function public.set_my_discovery_location(double precision, double precision) to authenticated;
grant execute on function public.clear_my_discovery_location() to authenticated;
grant execute on function public.has_active_discovery_location() to authenticated;
grant execute on function public.discover_nearby_profiles(integer) to authenticated;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'tandem-expire-member-discovery-locations',
  '* * * * *',
  'delete from private.member_discovery_locations where expires_at <= now()'
);
