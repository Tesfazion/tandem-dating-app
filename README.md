# Tandem

**Meet someone worth meeting.** A conversation-first dating product concept built with React 19, Vite, Tailwind CSS 4, and Framer Motion.

## Current state

Tandem has a connected Supabase foundation, but it is **not ready for public launch**. Supabase Auth, profile setup, private photo upload, discovery, likes, reciprocal matches, chat, blocks, reports, account export, account deletion, role-gated photo/report review with private action auditing, member visibility controls, server-persisted quiet hours, and private in-app notifications have implementations. Twenty-three database migrations and two authenticated Edge Functions are deployed. The new location-sharing migration and updated export function still need deployment and live acceptance. Age-declaration and community-guideline-preview acceptance are recorded against a preview document version; these are not final legal agreements.

The app displays a connected-preview notice when Supabase is configured. It calls out the remaining safety and operations limits. When no Supabase environment is configured, the app runs its local demo mode with fictional profiles and simulated actions.

The following are still not established: identity or robust age verification, trusted moderator assignment and staffed report review/appeals, content scanning, a public support operation, payment processing, outbound notifications, production hosting, tested backup restoration, and legal approval. Do not onboard public members or charge users until the relevant release gates in [TODO.md](TODO.md) and [PHASE-3-OPERATIONS.md](PHASE-3-OPERATIONS.md) are complete.

## Product idea

Tandem explores a conversation-first introduction: members respond to specific profile prompts, see shared-interest cues, and begin with a more personal opening than a swipe alone. Whether this creates a meaningful advantage over competitors still needs validation with target adults.

## Local setup

```bash
npm install
npm run dev
```

For local demo mode, leave Supabase variables unset. To use the connected Supabase preview, copy `.env.example` to `.env.local` and use the project's URL and publishable key. The browser publishable key is intended to be public; never put a database password or `service_role` key in a `VITE_` variable.

```bash
npm run build
npm run lint
npm test
```

## Main areas

| Area | Current behavior |
| --- | --- |
| Auth | Local demo account or Supabase email/password account, email confirmation, session restore, and password recovery |
| Onboarding and profile | Profile fields, adult self-declaration, user-selected photo upload to private storage, and profile completion checks |
| Discovery | Fictional local profiles in demo mode; approved, discoverable profiles from Supabase in connected mode |
| Likes and matches | Local demo state or persisted Supabase likes and reciprocal matches |
| Chat | Simulated local replies in demo mode; persisted messages, Realtime updates, read receipts, block, report, and history-preserving unmatch in connected mode. Connected members can explicitly share a one-time current location in an active match; it expires after 15 minutes and is revocable. No background tracking is used. |
| Settings | Local demo settings or connected privacy/preferences, visibility, quiet hours, export, and account-deletion controls |
| Tandem Plus | Pricing preview only; no charges or active paid entitlements |
| Safety and policies | Guidance and policy previews; no staffed safety operation or legal review |

## Repository map

```text
src/
├── components/   Shared UI, navigation, discovery cards, landing sections
├── context/      Auth, profiles, theme, and language state
├── data/         Fictional profiles, prompts, plans, FAQs, and cities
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
