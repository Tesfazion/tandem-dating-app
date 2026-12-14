# Phase 3 operations and fallback plan

This is an implementation checklist for the Tandem Supabase foundation. It records concrete alternatives where a vendor, legal decision, operator, or second real account is still needed. It is not evidence that production operations are configured.

## Current verified state

- The connected Supabase project has twenty-three applied migrations and two deployed authenticated Edge Functions (`data-export` and `delete-account`).
- The Supabase organization is on the Free plan. Automatic daily database backups and PITR are not included; Supabase recommends regular CLI dumps and off-site storage on Free. Database dumps do not include Storage object contents. See [Supabase backup guidance](https://supabase.com/docs/guides/platform/backups). Supabase also notes that Free projects may be paused after seven days without activity; see its [production checklist](https://supabase.com/docs/guides/deployment/going-into-prod).
- The app uses the public publishable key only. Never put a database password, service-role key, or other privileged secret in the browser or `.env.example`.
- A Vercel SPA rewrite and baseline security headers are in `vercel.json`; the repository is not connected to a Vercel project and has not been deployed there.
- The current workspace has no Vercel CLI installation or linked project. A project owner must connect the hosting account and choose the deployment target before a preview can be deployed.
- The authenticated `data-export` function is deployed at version 3. It returns a versioned private JSON export, paginates collection queries, includes match conversation/message history, and disables caching. The authenticated `delete-account` function is deployed at version 2 and recursively pages through the member's private media, removing it in bounded batches before deleting Auth. Neither deployed flow has yet been exercised with a dedicated test account.
- Database policies, interaction throttles, private profile media, email confirmation gates, and the profile-completion function are in place. The privileged implementation lives in the `private` schema; the public RPC is an invoker wrapper.
- The signup screen records self-declared 21+ status and acceptance of the community-guidelines preview in the consent ledger. This records a member action but does not make the draft policies legally approved or provide robust age assurance.
- Profile completion requires those recorded preview acknowledgements. Pending image object keys are filtered from the discovery view; a moderator/admin role in trusted `app_metadata` is required to read the review queue and approve photos. The app includes a staff review screen, but no moderator account has been assigned.
- Members can pause/resume their own discovery profile through a server-checked RPC. Notification toggles and quiet-hours times plus timezone persist in Postgres. Match and incoming-message events create recipient-only database notifications, streamed through Supabase Realtime; members can mark them read. The live UI clearly states that email and push delivery are not configured.
- A role-gated report queue supports triage/dismissal and writes reviewer decisions/notes to a private audit table that member roles cannot read. This workflow still needs staffed response standards, training, appeals, and a tested escalation process.
- A read-only access audit found RLS enabled on every public table and no public table or view selectable by the `anon` role. Anonymous grants on interaction tables and the discovery view were revoked. No public `SECURITY DEFINER` routine is executable by `anon` or `authenticated`. The profile photo bucket is private, limited to JPEG/PNG/WebP and 5 MB, with authenticated owner/moderator policies.
- Supabase security, performance, and health checks completed. The project owner has deferred the Pro-plan leaked-password check until later; track it as a launch-hardening follow-up. Unused-index notices are expected on a project with no meaningful member traffic.
- `npm run build`, `npm run lint`, and `git diff --check` pass. The lint command reports advisory React warnings. The production build now splits React, Motion, and Supabase vendor code.

## Release gates and fallback choices

| Gate | Required before public launch | Safe fallback while blocked |
| --- | --- | --- |
| Auth hardening | Set server-side minimum password length and character requirements; verify email confirmation, recovery redirects, rate limits, and allowed redirect URLs on the production domain. Revisit leaked-password protection on Pro+ before public launch if accepted by the owner. | Owner decision: defer the Pro-plan breached-password feature during development. The client requires 12+ characters, mixed case, a number, and a symbol; matching these requirements in Auth settings adds server-side enforcement on supported project settings. The client rule does not detect breaches. Keep public registration closed until age assurance and regional review are approved. |
| Member-to-member acceptance | Use two controlled, verified adult accounts to test onboarding, discovery, reciprocal likes, chat, receipts, block, report, unmatch, export, and deletion. | Keep the project in a private/staging pilot. Do not manufacture test users or claim the live flow is end-to-end verified. |
| Age assurance | Select a region-appropriate age-assurance method with privacy/legal review and a documented appeal path. The current 21+ birth-date check is self-declared and is not identity or age assurance. | Keep the service closed to public registration until a suitable process is selected. Do not collect identity documents as a shortcut. |
| Media moderation | Assign a trusted moderator role through an owner-controlled server-side Auth operation, staff the review queue, define prohibited content/escalation rules, and test image moderation before making photos discoverable. | Keep uploaded media pending and discovery private; use no unreviewed public profile photos. |
| Payments | Revisit in Phase 6 after retention and willingness-to-pay research. If monetizing, choose a provider, confirm tax, renewal, refund, cancellation, app-store, and regional obligations, then test verified webhooks. | Phase 3 remains free: Plus and checkout are preview-only, and no charges or paid entitlements are active. |
| Notifications | Revisit email/push only if research or launch requirements call for external delivery. Then choose a provider, configure consent and unsubscribe handling, add retries, and verify quiet-hours enforcement. | Current Phase 3 scope is in-app match/message notifications via Realtime; email and push are not required for this private pilot. Quiet hours do not suppress in-app events. |
| Backups and recovery | Record RPO/RTO, produce regular schema and data dumps, store them encrypted off-site, separately protect profile-photo objects, and restore into an isolated environment to verify integrity and recovery time. Protect deployment secrets; assign an incident owner and rollback procedure. | Current Free plan has no automatic backups or PITR. Use Supabase CLI dumps and encrypted off-site storage while closed to public registration. Supabase database dumps exclude Storage object contents, so photo recovery needs its own process. |
| Hosting | Connect the repo to the chosen host, add separate preview/production Supabase values, set the domain's Auth redirects, monitoring, and rollback, then verify deep links on the deployment. | A Vercel SPA rewrite and baseline response headers are prepared in `vercel.json`; no Vercel project is connected or deployed yet. Keep the Supabase project private and account for Free-plan inactivity pauses. |
| Legal/privacy | Have qualified counsel review launch-region terms, privacy notice, retention, user rights, evidence preservation, and cross-border processing. | Restrict launch to an approved jurisdiction and collect only the minimum account/profile data needed for controlled testing. |

## Acceptance evidence to attach before marking gates complete

For the prepared Vercel deployment, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` separately for preview and production. These are browser-visible project URL and publishable key values; never add the database password or service-role key. Configure the same deployment URLs in Supabase Auth's allowed redirect URLs after the project is connected. The repo configuration handles SPA deep links and baseline response headers, but does not constitute a deployment or production domain setup.

### Manual backup fallback for the current Free plan

This is a runbook, not evidence that backups have run. Do not store database passwords, access tokens, dumps, or user data in the repository.

1. On the project owner's secured workstation, install the Supabase CLI and Docker Desktop, authenticate with Supabase, and link the project using `supabase link --project-ref jcimkwgneyzbspslsnvx`. Enter the database password only into the CLI's local prompt; never paste it into chat or commit it.
2. Dump the schema and application data into a restricted, encrypted backup folder outside the repository:

   ```powershell
   supabase db dump --remote -f "<secure-backup-folder>\schema.sql"
   supabase db dump --remote -f "<secure-backup-folder>\data.sql" --use-copy --data-only
   ```

3. Record file hashes and the backup timestamp without recording database URLs, passwords, or member data. Copy the encrypted files to an off-site location with access limited to the owner and backup operator.
4. Profile photos are separate Storage objects and are not included in these database dumps. Choose an encrypted object-backup destination and verify object restore separately before allowing real profile photos.
5. Restore the database dumps into a disposable isolated project or local environment. Record integrity checks, elapsed time, and missing data. Do not experiment on the live database.

Because the project currently has no controlled real-member acceptance accounts, do not generate sample personal data just to exercise backup restoration. Use a disposable isolated environment and synthetic records once the operator has prepared it.

For moderator access, a project owner must set the user's `app_metadata.role` to `moderator` through the Auth Admin API from a trusted server-side environment. Do not use `user_metadata` or expose the service-role key in the browser. The first moderator must be assigned by the owner; the app intentionally has no self-service role escalation.

1. Record the tested environment and app build; do not include credentials or member data in the record.
2. For Auth and matching, record both test account states and the expected outcomes for each flow.
3. For export and deletion, verify the downloaded archive and post-deletion behavior using accounts created specifically for testing, then remove those test accounts.
4. For backup recovery, record the restore point, restored environment, integrity checks, time taken, and any gaps.
5. For moderation and incident response, record an assigned operator, escalation contact, coverage hours, and tested report/block handling.

## Launch decision

Do not mark Phase 3 complete while any release gate above lacks its required evidence. The fallback options let development continue without pretending unavailable vendors, real-member testing, legal review, or production operations have been completed.
