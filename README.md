# Tandem

**Meet someone worth meeting.** A conversation-first dating application built with React 19, Vite, Tailwind CSS 4, and Framer Motion.

## Current state

Tandem connects to Supabase for authentication, profiles, photo uploads, discovery, likes, reciprocal matches, chat, blocks, reports, account settings, and in-app notifications. It has no offline demo accounts, sample profiles, canned replies, simulated reports, or simulated purchases. If Supabase is not configured, account and member features are unavailable instead of falling back to fabricated data.

The nearby-discovery and matched-chat location migrations are authored in `supabase/migrations/`, but their deployment and two-member live acceptance have not been verified. Nearby discovery is opt-in, stores coordinates privately for up to 24 hours, and returns approximate distances only. Paid plans, identity verification, and a public support operation are not available.

Tandem is **not ready for public launch**. Trusted moderator assignment and staffed report review/appeals, content scanning, production hosting, tested backup restoration, and legal approval are still outstanding. Do not onboard public members or charge users until the relevant release gates in [TODO.md](TODO.md) and [PHASE-3-OPERATIONS.md](PHASE-3-OPERATIONS.md) are complete.

## Product idea

Tandem explores a conversation-first introduction: members respond to specific profile prompts, see shared-interest cues, and begin with a more personal opening than a swipe alone. Whether this creates a meaningful advantage over competitors still needs validation with target adults.

## Local setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and configure the project's Supabase URL and publishable key to enable account features. Without these values, the application fails closed and displays an account-service status message. The browser publishable key is intended to be public; never put a database password or `service_role` key in a `VITE_` variable.

```bash
npm run build
npm run lint
npm test
```

## Main areas

| Area | Current behavior |
| --- | --- |
| Auth | Supabase email/password account, email confirmation, session restore, and password recovery; unavailable without Supabase |
| Onboarding and profile | Member-provided profile details, adult self-declaration, private photo uploads, and profile-completion checks |
| Discovery | Approved, discoverable Supabase profiles; nearby results require the location migration and explicit opt-in |
| Likes and matches | Persisted Supabase likes and reciprocal matches |
| Chat | Persisted messages, Realtime updates, read receipts, block, report, and history-preserving unmatch. Matched-chat location shares require explicit confirmation and expire after 15 minutes when the migration is deployed. |
| Settings | Connected privacy/preferences, visibility, quiet hours, export, and account-deletion controls |
| Tandem Plus | Paid plans and checkout unavailable; no charges or active paid entitlements |
| Safety and policies | Safety guidance and service information; staffed safety operations and legal review remain outstanding |

## Repository map

```text
src/
├── components/   Shared UI, navigation, discovery cards, landing sections
├── context/      Auth, profiles, theme, and language state
├── data/         Prompt templates, FAQs, and onboarding options
├── hooks/        Browser state helpers
├── i18n/         English and Arabic dictionaries
├── lib/          Supabase client and shared helpers
└── pages/        Landing, auth, onboarding, discovery, chat, settings, safety, policies
supabase/
├── functions/    Authenticated account export and deletion functions
└── migrations/   Database schema, policies, throttles, and security changes
```

## Service and release planning

- [TODO.md](TODO.md) is the phase checklist and completion bar.
- [ARCHITECTURE-PROPOSAL.md](ARCHITECTURE-PROPOSAL.md) records the proposed production architecture.
- [PHASE-3-OPERATIONS.md](PHASE-3-OPERATIONS.md) lists release gates and safe fallbacks.
- [PHASES-1-6-GENERIC-BASELINE.md](PHASES-1-6-GENERIC-BASELINE.md) contains the clearly labeled generic research, safety, measurement, and growth baseline; it does not claim real-world evidence.

The local tests, build, and lint commands are not substitutes for a two-member integration trial, accessibility audit, security review, restore drill, legal review, or staffed pilot.
