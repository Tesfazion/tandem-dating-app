# Tandem service architecture proposal

**Status:** proposal for product, security, privacy, and regional hosting review. This is not an implemented or approved production system.

## Recommended first production shape

- **Web client:** keep the existing React/Vite app; call a same-origin, versioned HTTPS API. Never put privileged service keys in browser code.
- **API:** TypeScript Node.js service with a modular monolith boundary (identity, profiles, discovery, likes/matches, messaging, safety, billing, notifications). Start as one deployable service to keep operations manageable; split services only when measured load or team ownership requires it.
- **Data:** managed PostgreSQL as the source of truth. Use migrations, encrypted connections and storage, least-privilege database roles, automated backups, and tested point-in-time restore. Keep location coarse; do not persist precise location for matching.
- **Identity:** use a reputable managed identity provider with verified email or phone, secure recovery, short-lived sessions, revocation, rate limits, and an age-assurance vendor selected after regional legal and privacy review. Do not build password storage or age verification from scratch.
- **Media:** private object storage with short-lived signed upload/download URLs, size/type limits, metadata stripping, malware/content checks, moderation status, and deletion lifecycle. Serve only approved images through a CDN.
- **Realtime:** begin with authenticated WebSocket delivery backed by durable PostgreSQL message records and an outbox/queue for fan-out. Reconnect by cursor; never treat socket delivery as the source of truth.
- **Hosting:** select a managed cloud and region only after launch-country, residency, latency, vendor, and counsel review. Keep separate development, staging, and production accounts; infrastructure as code; TLS; managed secrets; and no production data in development.
- **Operations:** centralized structured logs with sensitive-field redaction, metrics, traces, uptime alerts, incident runbooks, backup restore drills, deployment rollback, and documented service objectives. Audit safety and admin access.
- **Payments:** use a hosted payment provider and its verified webhooks. Keep payment card data out of Tandem systems. Do not charge until pricing, tax, refund, cancellation, and app-store obligations are settled.

## Security and privacy boundaries

1. Every API operation checks authenticated identity, object ownership, and action-specific authorization on the server.
2. Collect the minimum data needed; separate identity records from public profile data and restrict staff access by role.
3. Provide consent records, export, deletion, retention schedules, and legal holds before onboarding real members.
4. Block immediately suppresses future discovery and contact; reports enter a staffed queue with evidence access controls and appeal handling.
5. Matching creates a conversation only after both members have consented. A one-sided like never grants message access.
6. Rate-limit signup, login, search, likes, messages, uploads, and reports; add abuse detection without exposing private activity unnecessarily.

## Decisions required before implementation

- Launch country/countries, data residency, legal entity, age threshold, and counsel-approved age assurance.
- Cloud provider, region, identity vendor, media moderation vendor, and incident/support coverage.
- Moderation staffing and operating hours, escalation deadlines, evidence retention, appeals, and emergency process.
- Expected initial city scale, availability target, budget, and on-call ownership.
- Whether the proposed managed identity and hosting vendors meet privacy, contract, and data protection requirements.

## Delivery sequence

1. Approve threat model, region, vendors, data map, retention schedule, and moderation operations.
2. Provision isolated environments and CI/CD with secret scanning, migrations, backups, and rollback.
3. Implement identity/session lifecycle, account deletion/export, authorization middleware, and audit logging.
4. Add profiles and consent, then reciprocal matching, private messaging, media moderation, reports/blocks, and notifications.
5. Run security review, restore drill, accessibility review, and a staffed city pilot before public launch.

## Not yet done

The Supabase project now has the initial migrations and an authenticated data-export function. This proposal is not a substitute for a threat model, penetration test, regional privacy review, or staffed moderation operation. Payment and notification vendors, production hosting, age assurance, recovery, and operational controls remain unconfigured.
