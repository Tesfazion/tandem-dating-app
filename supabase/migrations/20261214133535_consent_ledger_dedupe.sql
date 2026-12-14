create unique index member_consents_member_type_version_uidx
  on public.member_consents (member_id, consent_type, document_version);
