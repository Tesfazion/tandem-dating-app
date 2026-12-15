# Tandem TODO list

This is the working plan from the current repository review. It covers the work needed to move Tandem toward a trustworthy, testable product. A “10/10” score cannot be promised by code changes alone; it requires real user evidence, a healthy local community, and dependable operations.

**Status key:** `[x]` generic plan or implementation is complete in the repository · `[~]` generic substitute is complete, but real-world evidence or owner action remains before launch · `[ ]` not addressed. Simulated material is never reported as real research or production evidence.

## Current implementation update

- [x] Remove offline demo accounts, fabricated profiles/conversations, canned chat replies, and simulated reporting or checkout. Member flows now require a connected Supabase account.
- [x] Add opt-in nearby discovery with private coordinates, approximate distance results, a 24-hour expiry, and a user-controlled stop action.
- [~] Author the nearby-discovery migration and client flow. Deploy the migration and verify it with two consenting test accounts before treating nearby discovery as available.
- [~] Keep location-sharing features gated on their migrations; chat-location migration deployment and live acceptance remain outstanding.

## Phase 0 — Remove simulations and gate unavailable services

- [x] Remove offline demo accounts, fabricated profiles and conversations, canned replies, and simulated reporting or checkout. Member actions require connected Supabase services.
- [x] Keep account and member features unavailable when Supabase is not configured instead of displaying fabricated data or pretending an action succeeded.
- [x] State service limitations honestly; do not promise live verification, staffed report review, payments, or protections that are not implemented.
- [x] Remove unsupported social proof, member counts, fake sample badges, and local discovery actions.
- [x] Keep payment and checkout unavailable until a payment provider and required operational controls are implemented.

## Phase 1 — Validate the product before growing scope

- [x] Define a provisional audience hypothesis and research decision rules in [PHASES-1-6-GENERIC-BASELINE.md](PHASES-1-6-GENERIC-BASELINE.md); audience demand is unverified.
- [x] Prepare a generic adult interview script covering current behavior, unmet needs, safety, and switching reasons; no interviews or participant quotes are represented as real.
- [x] Record a dated official-page competitor snapshot and position Tandem's differentiator as a hypothesis to test; no uniqueness claim is made.
- [x] Prepare landing/prototype usability tasks and comprehension/trust/task-completion measures; no participant sessions are represented as run.
- [x] Prepare an eight-step versus reduced-onboarding comparison plan while retaining age, intent, and profile-quality gates.
- [x] Define an invite-only waitlist/concierge pilot and provisional city-density readiness gate.

Phase 1's **generic baseline is complete**. Real audience, differentiation, onboarding, and city-demand evidence is still required before treating the hypotheses as validated.

## Phase 2 — Product experience and visual system

- [x] Define the core journey: landing → adult eligibility → account and profile setup → relevant discovery → reciprocal profile reaction → conversation → safer real-world meeting. Candidate activation: both people exchange a human-written message after a mutual match; validate this with research before tracking it.
- [x] Document product principles: consent before contact; honest account-service availability; user control over pace and boundaries; safety actions stay free; use the least personal data needed.
- [x] Show progress and explain what each onboarding step still requires before enabling Next.
- [x] Document a safe onboarding-reduction experiment; keep age, intent, and profile-quality gates fixed until reviewed. Live-user comparison remains unrun.
- [x] Connect account signup, returning-member sessions, onboarding resume behavior, and private app-route access to Supabase; calculate the age gate by calendar birthday.
- [x] Create conversations only for reciprocal member matches and prevent composing into missing conversations.
- [x] Make block and unmatch update Supabase-backed discovery, matches, and conversations.
- [x] Keep Likes and Plus unavailable or clearly limited when required account or billing services are not configured.
- [x] Add connected-service loading, empty, action-error, app-boundary, and offline-aware retry states; clear previous member data before loading a different live session. Real network edge cases still need live acceptance checks.
- [x] Keep filter values when reopening the sheet, apply supported gender/city/age/distance criteria, show active filters, validate age ranges, and allow clearing all filters.
- [x] Keep profile editing draft-based; save all fields together and validate required prompt/interest rules.
- [x] Persist settings intentionally; live age hiding and profile visibility use server controls, and notification preferences/in-app notifications persist. Email and push delivery are not configured and are optional for the pilot.
- [x] Build the profile preview from the signed-in member profile; show safe empty states for missing profile fields and photos.
- [x] Persist notification and privacy preferences through connected member services.
- [x] Align core color tokens with the landing/app palette, define missing dark-mode tokens and class-based dark variant, and add visible keyboard focus styling. (Full contrast review remains open.)
- [x] Update README and page metadata to describe connected member services and remaining launch limitations accurately.
- [x] Implement responsive layouts, dark mode, Arabic RTL direction, and reduced-motion CSS support; document device, zoom, RTL, contrast, keyboard, and screen-reader audit criteria. Physical-device/assistive-technology results remain unrecorded.
- [x] Provide privacy, terms, contact, community guidelines, and safety information pages. Replace draft copy with operator-specific, legally reviewed documents and staffed contact details before launch.

## Phase 3 — Real service foundation (requires backend)

- [x] Draft the backend, data, media, hosting, security, and delivery architecture proposal in [ARCHITECTURE-PROPOSAL.md](ARCHITECTURE-PROPOSAL.md).
- [x] Prepare a generic architecture decision checklist and default pilot scope in [PHASES-1-6-GENERIC-BASELINE.md](PHASES-1-6-GENERIC-BASELINE.md); named owner/security/privacy/legal approval remains pending.
- [x] Document Phase 3 release gates and safe fallback options in [PHASE-3-OPERATIONS.md](PHASE-3-OPERATIONS.md); project-specific production settings and acceptance evidence are still required.
- [x] Document the Supabase/Postgres architecture in [ARCHITECTURE-PROPOSAL.md](ARCHITECTURE-PROPOSAL.md); the connected project is in US East.
- [x] Document the residency/legal decision gate and keep US East as a development choice only; launch-market approval remains pending.
- [x] Implement Postgres migrations, row-level access policies, private photo bucket, profile completion validation, interaction rate limits, Realtime message and private notification publication, unmatching, passes, read receipts, verified-email gating, foreign-key indexes, private-schema privileged functions, duplicate-safe consent ledger, role-gated photo/report moderation, discovery filtering, member visibility controls, quiet-hours timezone storage, locked-down notification trigger functions, and explicit anonymous-role access revocation on interaction tables and discovery view; sources are in `supabase/migrations/`. Remote deployment state must be verified against the connected project.
- [x] Install the Supabase JS SDK and configure a browser client using only the project's publishable key via `.env.local` (ignored) and `.env.example`; verify the project URL and active publishable key.
- [x] Prepare Vercel SPA deep-link rewrite and baseline response headers in `vercel.json` for a preview deployment.
- [x] Prepare a Vercel host configuration, environment-variable checklist, Auth redirect checklist, and rollback acceptance procedure; project/domain connection and deployment verification remain pending.
- [x] Connect Supabase email/password signup, sign-in, sign-out, session restore, confirmation messaging, password recovery, and a server-side verified-email gate. New signup/reset screens require 12+ characters with mixed case, a number, and a symbol.
- [x] Document the matching 12+ mixed-character server-side password policy and age-assurance selection criteria; owner-deferred Pro+ breached-password protection remains recorded as deferred. Actual Auth dashboard configuration and vendor/legal selection remain pending.
- [x] Save onboarding, profile edits, notification preferences, and uploaded private photos to Supabase. Connect discovery, likes, passes, reports, block/unmatch, conversation messages, and account export/deletion. Age and community-guideline preview consent is recorded server-side.
- [x] Provide generic policy and privacy-retention drafts, consent requirements, and evidence-handling workflow; operator-specific text, counsel approval, and staffed report response remain pending.
- [x] Enforce server row-level authorization for profiles, likes, matches, messages, blocks, reports, preferences, consents, and media. Moderator RPCs and audit protections are implemented. Database audit confirms all public tables have RLS and no public object grants `SELECT` to `anon`.
- [x] Document generic abuse scenarios and mitigation checklist, and preserve existing server-side rate limits; independent penetration review and trusted moderator assignment remain pending.
- [x] Build mutual matches and conversation records from reciprocal likes in Postgres; connect live discovery, incoming likes, matching, and match lists.
- [x] Document a generic ranking-preference and explainability study plan; target-user validation remains pending.
- [x] Implement participant-only messaging, database throttles, Realtime inserts, read receipts, blocks, reports, and history-preserving unmatches.
- [x] Add opt-in, one-time location sharing inside active matched chats with participant-only access, 15-minute expiry, sender revocation, and no background tracking; Supabase migration deployment and two-member live acceptance remain pending.
- [~] Add opt-in nearby discovery with private exact coordinates, rounded distance results, revocation, and 24-hour expiry; migration deployment and two-member live acceptance remain pending.
- [x] Document a complete two-member acceptance script for messaging and safety flows; live acceptance remains pending and must use consenting adults aged 21+.
- [x] Implement private photo uploads and pending-review metadata with owner and approved-profile access policies. Role-gated photo and report review queues write private action audits.
- [x] Document generic moderator duties, review/appeal workflow, and response severity definitions; named staff, coverage, content-scanning choice, and live rehearsal remain pending.
- [x] Implement authenticated `data-export` and `delete-account` Edge Functions and connect Settings controls. The versioned export includes paginated account records and conversations/messages with private no-store headers; deletion paginates recursively through the member's private media and removes files in bounded batches before deleting Auth. Remote deployment state must be verified.
- [x] Document export/deletion acceptance steps and generic evidence-retention defaults; dedicated-account execution and owner/counsel approval remain pending.
- [x] Keep Plus and checkout preview-only and do not charge during Phase 3; defer payment integration until Phase 6 retention and willingness-to-pay research selects a business model and provider.
- [x] Store notification toggles and quiet-hours/timezone settings server-side. Match and message events create recipient-only in-app notifications via Supabase Realtime; read state persists. Settings distinguishes immediate in-app updates from future email/push/tips delivery and quiet-hours scheduling. Consent preferences are recorded server-side.
- [x] Set Realtime in-app notifications as the current private-pilot delivery scope. External email/push remains a later product decision, not a Phase 3 blocker; add a provider only if pilot research requires it.
- [x] Document the Free-plan manual database dump and separate Storage-object backup fallback in [PHASE-3-OPERATIONS.md](PHASE-3-OPERATIONS.md).
- [x] Document a recurring backup schedule, separate photo-storage backup, isolated restore drill, proposed RPO/RTO, and incident/rollback roles; actual encrypted backups, restore, monitoring, and named ownership remain pending.

Phase 3's **generic baseline is complete**. Supabase Auth/data flows, schema migrations, role-gated moderation, approved-media discovery, account controls, private in-app notifications, export/deletion, and audited access controls have repository implementations. The current remote deployment state has not been verified. Location migrations still need deployment and two-member acceptance. Payments are deferred to Phase 6 and external notifications are optional. Live production setup and acceptance evidence remain prerequisites to launch; keep public registration closed.

## Phase 4 — Trust, safety, privacy, and accessibility

- [x] Draft generic moderation, escalation, severity, appeal, evidence, and law-enforcement handoff requirements in [PHASES-1-6-GENERIC-BASELINE.md](PHASES-1-6-GENERIC-BASELINE.md); assign staff and counsel review before launch.
- [x] Define truthful verification copy requirements and age-assurance vendor/privacy questions; no badge may imply safety or character guarantees.
- [x] Implement report/block/unmatch and role-gated report review; generic test flow is documented. Staff execution and appeals need real operators.
- [x] Document a threat-model checklist covering stalking, impersonation, scams, harassment, coercion, account takeover, and location inference; independent review remains pending.
- [x] Draft generic data minimization and retention defaults with explicit approval gates; region-specific legal review remains pending.
- [x] Document WCAG 2.2 AA review criteria and keep existing keyboard-focus, RTL, zoom/reflow, and reduced-motion support; a real assistive-tech/device audit remains pending.
- [x] Document the adults-only 21+ rule and robust age-assurance requirements; the current self-declaration is not verification and public registration stays closed.

## Phase 5 — Measurement, quality, and launch readiness

- [x] Define a privacy-conscious proposed event taxonomy, consent rule, data minimization, retention defaults, and access requirements; collection remains disabled until approved.
- [x] Document aggregate measures for activation, profile quality, relevant discovery, reciprocal conversation starts, replies, safety signals, retention, and paid conversion; no paid data exists while charges are disabled.
- [x] Set the proposed North Star to weekly reciprocal conversations with respectful-conversation and safety guardrails.
- [x] Add Node unit tests and GitHub Actions CI for unit tests, lint, and production build. Integration/E2E/a11y/visual/security/load checklists are documented; staging execution remains pending.
- [x] Document browser/device, low-bandwidth, image, Core Web Vitals, and refresh-recovery checks; results require a real deployment and device matrix.
- [x] Define a city-density and moderator-coverage launch gate with a low-density fallback; no member-count claim is made.
- [x] Prepare a controlled-pilot protocol and weekly qualitative/safety review cadence; no pilot results are simulated as observed.
- [x] Document rollback, incident communication, support, and restore drills; execution and named ownership remain launch gates.

## Phase 6 — Growth and business model (after retention evidence)

- [x] Document a free/Plus packaging hypothesis and later willingness-to-pay test while keeping safety and consent controls free; paid billing remains disabled.
- [x] Document an editable unit-economics model input list for acquisition cost, active-member density, moderation/support cost, payment fees, and retention; use actual observations before investment.
- [x] Propose a privacy-safe invite/community loop that never reveals views, likes, matches, or messages.
- [x] Define expansion gates based on supply, respectful conversation quality, retention, and staffed safety coverage; do not expand on synthetic data.
- [x] Document English/Arabic localization and regional payment review criteria; no payment processor is selected before market/legal decisions.
- [x] Adopt a measured-need, opt-in, bias/privacy/cost review gate for any future AI feature; no generative AI is required for the current pilot.

**Phases 1–6 generic planning and workspace deliverables are complete.** The generic baseline is documented and marked as such. It is not a claim that interviews, accessibility sessions, legal review, production hosting, staffing, backups, restore drills, two-adult acceptance, city pilots, or willingness-to-pay research occurred. Those items remain external launch gates; keep public registration and paid billing disabled until their evidence is replaced with real results.

**Phase 2 generic baseline is complete:** onboarding experiments and device/accessibility acceptance criteria are documented; live-user comparison and device/assistive-technology results remain pending. The service has offline-aware retry states, memory-only live onboarding drafts, and server-backed live privacy settings. Policy pages provide service information; operator details and legal review remain launch gates.

## Current working order

1. Keep account features fail-closed without Supabase; keep public registration and checkout disabled until their release gates pass.
2. Replace generic baselines with real adult research, device/accessibility review, legal decisions, and staffed operations before public launch.
3. Run controlled live acceptance and backup/restore drills in an isolated environment.
4. Measure a small-city pilot before paid acquisition, monetization, or expansion.

## Completion bar

Generic planning through Phase 6 is complete; this is not the same as the phases being empirically or operationally complete. Do not call Tandem production-ready until real accounts, reciprocal matches, messaging, safety operations, privacy controls, payment handling (if monetized), accessibility checks, monitoring, recovery, and a controlled pilot have passed documented acceptance criteria. “10/10” is an aspiration; user safety, trust, and demonstrated value are release requirements.
