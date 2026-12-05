# Eventia product completion audit

Audit date: 2026-12-05.

## Current implementation

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Supabase SSR.
- Cookie-backed authentication, account recovery, protected routes, organizer setup, event authoring/moderation, private event-cover storage, and saved-event synchronization are implemented. Browser authentication pages load with the configured project; actual confirmation/reset email and signed-in role flows still need verification against real test accounts.
- Public discovery reads published Supabase records and does not ship sample events. Local event imagery covers the categories and Cameroon’s ten regions.
- Complimentary tickets are supported for published events with free ticket tiers. Owners/editors can issue capacity-limited tickets; owners/scanners can check in attendees by QR camera or manual code and review event-scoped scan history. Ticket codes are randomly generated and stored as hashes. Paid checkout, payment, refunds, and payouts remain disabled.
- Complimentary-ticket emails can be sent through Resend when a verified sender and server-side credentials are configured. If sending fails, issuance remains successful and the organizer retains the one-time code for handoff. This provider path still needs live delivery verification.
- Application security headers provide MIME-sniffing and framing protections, a same-origin camera permission policy, and baseline Content Security Policy directives.
- Public About, help, privacy, cookie, terms, refund, organizer terms, accessibility, security, and data-deletion pages describe current product behavior. The owner has not decided the legal operator/contact or retention schedule. The Supabase project is in Europe (exact region identifier unconfirmed); qualified legal/privacy review remains required.
- `.env.example` contains placeholders only. The application does not use a Supabase service-role key.

## Verification state

- A read-only query to the configured Supabase project succeeded and found zero published events. This verifies basic API connectivity only.
- The user reports that all six migrations have been applied. The Supabase CLI is not linked, so migration history could not be independently listed.
- Read-only requests confirmed the migration-six `event_tickets` table and three RPCs exist and anonymous access/execution receives PostgreSQL permission code `42501`, as intended. This does not verify authenticated roles, ticket issuance, or scan concurrency.
- Authenticated authorization/RLS, event authoring, moderation, saved-event sync, ticket issuance, concurrent duplicate scans, camera access, and email delivery have not been verified with real test accounts.
- Production deployment and Vercel environment configuration are not verified.

## Release blockers

| Area | Remaining work |
| --- | --- |
| Database | Verify migration history when the project is linked; test all grants/RLS and authenticated RPC behavior in an isolated project and the configured project. |
| Real-user journeys | Test signup/confirmation/reset, event authoring/moderation, saved-event sync, complimentary ticket issuance, event-scoped scanner authorization, and concurrent scans using separate customer, owner, editor, scanner, and admin accounts. |
| Payments | Select and approve a marketplace-capable provider and settlement model before enabling paid checkout, orders, refunds, or payouts. |
| Communications | Configure monitored support/privacy/security contacts and verify Supabase Auth email plus optional Resend ticket email delivery in production. |
| Operations and policy | Define monitoring, backups/recovery, abuse controls, support channels, privacy retention/deletion, and reviewed legal/refund policies. Operator identity/contact and retention are undecided; confirm the exact Supabase region before finalizing policies. |
| Dependencies | `pnpm audit --prod` reports no known vulnerable runtime packages; `pnpm audit --dev` reports 33 advisories in development/build dependencies and needs follow-up. |
| Deployment and quality | Configure and validate Vercel, complete accessibility/performance review, and resolve or document applicable dependency advisories. |

Do not describe Eventia as fully production-ready until the migration, real-user, deployment, operational, and payment-provider blockers are resolved.
