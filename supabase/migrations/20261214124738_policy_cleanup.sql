-- The discoverable read policy already includes the signed-in member's own
-- profile, so a second permissive SELECT policy only adds planner overhead.
drop policy profiles_read_self on public.profiles;
