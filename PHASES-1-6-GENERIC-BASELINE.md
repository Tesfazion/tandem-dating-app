# Tandem phases 1–6: generic evidence and operating baseline

**Status:** Planning substitute prepared 15 December 2026. This is a generic, simulated baseline. It is not customer research, legal advice, security certification, an accessibility conformance claim, production evidence, or permission to open registration.

Use it to make reversible product decisions while the pilot is unavailable. Keep the listed hypotheses provisional and replace them with observed evidence before public launch or spending on growth.

## Phase 1 — Market and product hypotheses

### Provisional audience

Adults aged 21–35 in Addis Ababa looking for a committed relationship and preferring intentional introductions. This is a starting hypothesis derived from the current product concept, not a verified market segment.

### Competitor capability snapshot

Official product pages currently describe the following overlapping capabilities. Feature availability can vary by market and subscription tier; verify it again before relying on it in a launch comparison.

| Product | Publicly described capability | Implication for Tandem |
| --- | --- | --- |
| Hinge | Written, photo, and video prompts; optional Friend's Take contributions | Prompts and friend input alone are not a defensible differentiator. |
| Bumble | Opening Moves let a member choose or write a question for matches to answer | A conversation-first opening exists elsewhere. Tandem must test whether tying the opener to a specific shared interest or prompt improves replies. |
| Tinder | Photo verification, Face Check in selected markets, Relationship Goals, and safety controls | Verification and safety controls are category expectations; avoid implying a badge guarantees identity or safety. |
| Coffee Meets Bagel | Curated daily Suggested profiles alongside Discover browsing; core matching and chat are free | A smaller curated set and free core loop already exist in the category. |

Sources: [Hinge prompts](https://help.hinge.co/hc/en-us/articles/36311352171539-How-do-I-edit-my-Prompts), [Hinge Friend's Take](https://hinge.co/newsroom/friends-take), [Bumble Opening Moves](https://bumble.com/features/opening-moves/), [Tinder features and safety](https://tinder.com/vip/0), [Tinder photo verification limits](https://www.help.tinder.com/hc/en-us/articles/360034941812-Photo-Verification), and [Coffee Meets Bagel overview](https://help.ww.coffeemeetsbagel.com/hc/en-us/articles/33782916143635-About-Coffee-Meets-Bagel). Snapshot checked 15 December 2026.

### Tandem differentiation to test

Tandem combines a visible shared-interest explanation with a reaction attached to a particular profile prompt, then requires mutual interest before chat. The proposed outcome is more human-written first messages and more reciprocal, respectful conversations. This is a testable positioning statement, not a proven advantage; competitors already offer prompts, conversation starters, and curated discovery.

### Generic research plan and decision rules

- Recruit 8–12 consenting adults from the proposed audience for interviews; do not collect sensitive dating histories beyond what participants volunteer and consent to share.
- Ask about their last three dating-app experiences, where conversations stalled, what made a profile feel trustworthy, what they would switch for, and what would make them leave.
- Ask participants to explain the shared-interest cue in their own words, react to one specific prompt, complete signup and discovery, and describe what they believe the safety controls do.
- Compare the current eight-step onboarding with a prototype that keeps age, intent, minimum profile quality, and required policy acknowledgements but moves optional details later. Record completion, time, confusion, and stated trust.
- Use a small, invite-only waitlist/concierge pilot before marketing. Suggested readiness threshold: a local supply of at least 50 consenting, eligible members and trained moderator coverage before discovery is opened; confirm the number against staffing capacity and market conditions.
- Continue the shared-interest direction only if at least 6 of 8 interviewees can accurately explain it and the prompt reaction produces more substantive first messages in the pilot than a generic like. Treat these as proposed decision rules, not results.

**Illustrative scenario only:** A participant might say they understand the cue but would still choose based on intent and safety. This sentence is a hypothetical example, not a participant quote or finding. Store no synthetic quotes as research evidence.

## Phase 2 — Experience and design verification

- Preserve the current core journey and run the onboarding comparison above before removing required safety or profile-quality steps.
- Check responsive behavior at narrow mobile, large mobile, tablet, and desktop widths; at 200% zoom; with keyboard only; with a screen reader; with Arabic RTL; and with reduced motion. Record browser/device, route, issue, severity, screenshot, and retest result in an actual audit.
- Generic acceptance checklist: no clipped primary actions; all controls have accessible names and visible focus; form errors are announced and associated with fields; RTL preserves action order and alignment; reduced motion removes nonessential movement; text remains readable at 200% zoom; primary and safety controls meet WCAG 2.2 AA contrast and target-size criteria.
- Keep product settings behavior labeled by mode: local-demo settings affect only the local demo; connected settings must persist server-side and show a recoverable error if saving fails.
- Connected live onboarding drafts remain memory-only to avoid persisting profile text and images in browser storage. The tradeoff is that a refresh clears the draft; review that tradeoff during user validation.

## Phase 3 — Service foundation and generic operator runbooks

The connected preview already has 23 migrations, Supabase Auth/data, RLS, private profile photos, role-gated moderation queues, in-app notifications, and authenticated export/deletion functions. Keep the current free pilot, preview-only Plus, and private registration posture.

### Generic release configuration

- Apply the same server-side password minimum and character rules as the client (12 characters, upper/lowercase, number, symbol). The owner deferred the Pro-only breached-password setting; keep it recorded as deferred rather than represented as enabled.
- Configure preview and production domains separately, allow only exact Auth redirect URLs, require email confirmation, and test recovery links. Never place service-role or database credentials in browser configuration.
- Choose an approved launch region after privacy/legal review. Until then, the US East project is a development choice, not a residency approval.
- Keep checkout and paid entitlements disabled. External email/push remains optional; in-app Realtime notifications are the current pilot scope.
- Do not assign moderator rights from a browser or user-editable metadata. The project owner must grant trusted server-side roles and establish coverage.

### Generic operations schedule

| Cadence | Generic action | Evidence record |
| --- | --- | --- |
| Daily during pilot | Review service availability, queued reports/photos, and unresolved high-severity incidents | Timestamp, operator, counts, escalation outcome; exclude profile contents from routine metrics |
| Weekly | Review signup, profile completion, match-to-conversation, reply, block/report, and retention aggregates | Aggregates only, minimum cohort size 10, access limited to named operators |
| Weekly | Create encrypted database backup and separate private-media backup | Timestamp, encrypted object location, hashes, operator |
| Monthly | Restore the latest backup to an isolated project and test login, discovery, chat, and media references | Restore duration, missing rows/objects, RPO/RTO, corrective actions |
| Quarterly and before major release | Recheck access policies, secrets, dependency advisories, incident contacts, rollback and deletion flows | Reviewer, scope, findings, retest status |

Suggested initial internal targets (not a service guarantee): RPO 24 hours and RTO 8 hours. The service owner must confirm achievable targets and assign a responder before public launch.

### Generic incident and moderation response

1. Protect the reporting member first: acknowledge receipt, preserve only necessary evidence, and restrict contact/discovery where policy supports it.
2. Assign a case ID and severity; limit case access to trained moderators.
3. Triage immediate threats promptly, preserve an audit trail, and escalate emergencies to appropriate local services. Do not promise emergency response by Tandem.
4. Notify affected members only when safe and legally appropriate. Record decision reason, reviewer, timestamps, and appeal route.
5. Review the incident after resolution and update controls. Never share reporter identity or private dating activity in analytics or referrals.

Generic severity definitions: critical = credible imminent threat or exposed sensitive data; high = credible coercion, stalking, impersonation, or repeated harassment; standard = other policy reports. Response-time targets must be selected after staffing and local legal review; do not publish an unstaffed promise.

### Generic privacy and data lifecycle defaults

Collect only fields required for account, matching, safety, and member-requested support. Do not log message bodies, exact birth dates, email addresses, precise location, report details, or photo URLs in analytics. Proposed defaults for owner/counsel review: retain raw security logs 30 days; retain closed moderation case evidence 180 days unless a documented safety/legal hold applies; remove deleted-account data within 30 days subject to a documented exception and backup expiry schedule. These are proposals, not legal determinations or current configured retention settings.

## Phase 4 — Trust, safety, privacy, accessibility

- Keep report, block, unmatch, visibility pause, and account deletion free and easy to find.
- Use a generic policy baseline that prohibits underage accounts, coercion, harassment, threats, impersonation, scams, non-consensual sexual content, doxxing, and attempts to evade blocks. Publish only after local counsel and operators adapt it.
- Age gate: retain the 21+ product rule; do not call self-declared birth date age verification. Select a privacy-preserving assurance provider only after regional/legal review, minimizing retained identity data and defining appeals and deletion.
- Verification language: state exactly what was checked, when, and its limits. No badge guarantees honesty, character, identity beyond its defined check, or safety.
- Content moderation fallback: keep uploaded photos private and pending until a trained moderator reviews them. Automated scanning can assist triage only after vendor/privacy review; do not let an unvalidated model silently make final safety decisions.
- Complete the accessibility checklist in Phase 2 and record exceptions before making a conformance claim.

## Phase 5 — Measurement and quality

### Privacy-conscious event taxonomy

Proposed events: `signup_started`, `signup_completed`, `profile_completed`, `profile_approved`, `discovery_profile_viewed`, `prompt_reaction_sent`, `mutual_match_created`, `conversation_started`, `member_message_sent` (count only), `block_created`, `report_submitted` (category only), `account_deleted`, and `pilot_returned_week_1`.

Do not include names, email, message text, prompt answers, exact birth date, precise location, photo URL, report narrative, or third-party identity. Use a random pseudonymous member ID with a documented rotation/deletion strategy. Require clear analytics consent, document purpose and retention, and allow withdrawal. Keep analytics disabled until consent, retention, access controls, and region are approved.

Suggested North Star: weekly reciprocal conversations where both members send at least one human-written message, with safety reports, blocks, and retention as guardrails. Do not optimize swipe volume.

### Quality gates

- Unit: password policy, age/date calculations, filter behavior, serialization, and pure privacy/event helpers.
- Integration: RLS boundaries, visibility pause, mutual match, block/unmatch, notification recipient scope, export, and deletion.
- End-to-end: signup/recovery, onboarding, moderation approval, two-member match/chat, reporting, export, and deletion using isolated accounts.
- Accessibility: keyboard, screen reader, contrast, 200% zoom, RTL, reduced motion, focus/error announcements.
- Performance: low-bandwidth image behavior, route recovery after refresh, Core Web Vitals, and representative load.
- Release: production build, lint, unit/integration/acceptance evidence, rollback drill, and restore evidence attached to a release record.

Unit tests and build/lint can run in CI now. Integration/E2E and accessibility automation require controlled test accounts and a staging environment; do not claim those checks passed until run.

## Phase 6 — Growth and business model

- Keep free: reporting, blocking, privacy controls, account export/deletion, and core reciprocal conversation.
- Generic packaging hypothesis for later price research: Free includes complete profile, curated discovery, prompt reactions, mutual matches, and chat; Plus may add optional convenience controls such as additional filters or profile organization. Do not sell safety, consent, or guaranteed visibility.
- No charge or paid entitlement is active. Before choosing a provider, test willingness to pay with price interviews and a non-binding concept page, then model payment fees, moderation/support, refunds, taxes, renewals, cancellations, and regional obligations.
- Referral hypothesis: invite a friend to a privacy-safe local event or waitlist; never expose who a member viewed, liked, matched, or messaged.
- Expand only after the first city has stable supply, respectful conversation quality, staffed safety coverage, and retention that meets owner-approved thresholds. Translation can be explored for English and Arabic, with human review for safety/policy language before release.
- Do not add generative AI to profile or message content by default. Consider a feature only after a measured user problem, explicit opt-in, bias/privacy review, cost cap, and a non-AI alternative.

## Evidence replacement register

| Generic substitute in this file | Replace with before public launch |
| --- | --- |
| Audience, competitor implications, and differentiator hypothesis | Dated interviews, observed usability sessions, and local waitlist/pilot results |
| Simulated operational schedule and incident policy | Named operators, contact tree, response coverage, rehearsal, and jurisdiction review |
| Proposed privacy retention and analytics | Approved notice/consent, configured retention, access review, and deletion/backup expiry evidence |
| Generic accessibility checklist | Device/assistive-technology audit with issue log and retest |
| Suggested pricing and referral hypothesis | Willingness-to-pay research, unit economics, and privacy review |
| Suggested backup targets | Executed encrypted backup and isolated restore drill with measured RPO/RTO |

**No synthetic result, quote, participant, moderator, legal approval, production event, or restore drill is represented as real evidence.**
