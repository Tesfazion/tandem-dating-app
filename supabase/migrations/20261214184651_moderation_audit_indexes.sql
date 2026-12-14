create index moderation_report_actions_moderator_idx
  on public.moderation_report_actions (moderator_id);

create index profile_media_reviewed_by_idx
  on public.profile_media (reviewed_by);

create policy moderation_report_actions_deny_member_access
  on public.moderation_report_actions
  for all to anon, authenticated
  using (false)
  with check (false);
