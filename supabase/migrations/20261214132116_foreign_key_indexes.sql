create index blocks_blocked_id_idx on public.blocks(blocked_id);
create index matches_member_high_idx on public.matches(member_high);
create index member_consents_member_granted_idx on public.member_consents(member_id, granted_at desc);
create index member_passes_target_idx on public.member_passes(passed_member_id);
create index messages_sender_created_idx on public.messages(sender_id, created_at desc);
create index reports_reporter_created_idx on public.reports(reporter_id, created_at desc);
create index reports_subject_created_idx on public.reports(subject_id, created_at desc);
create index unmatches_member_high_idx on public.unmatches(member_high);
create index unmatches_ended_by_idx on public.unmatches(ended_by);
