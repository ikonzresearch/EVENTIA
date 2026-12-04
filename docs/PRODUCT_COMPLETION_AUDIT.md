# Eventia product completion audit

Audit date: 2026-11-30. The current workspace is an imported folder without a `.git` directory, so no branch history or repository diff is available.

## Runtime and architecture

- Next.js 16.4.6 App Router, React 19, TypeScript, Tailwind CSS 4, pnpm.
- Supabase SSR packages are installed. Cookie-backed server/browser clients and root `proxy.ts` refresh sessions using Next.js 16 conventions.
- Supabase configuration uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; secrets are not included. `.env.example` is committed/unignored as a template, while `.env*` remains ignored.
- `supabase/migrations/20261130000000_initial_marketplace.sql` defines profiles, organizations/members, events, publication roles, membership helper functions, and row-level security.
- Public catalog and organizer queries are server-side Supabase repositories. The home page no longer contains duplicated example events.

## Implemented in this phase

- Supabase-backed sign-up, email callback, login, reset email/password update, sign-out, session refresh, protected account pages, and safe local return-path handling.
- New users receive the database default customer role; the client cannot self-assign admin.
- Organizer account setup creates the organization and initial owner membership atomically with a database RPC.
- Public pages query only future published events and associated organizers. Unconfigured, empty and query-error states are distinct; no fixture event or organizer records are shipped.
- Organizer/admin/scanner paths require session plus organization/admin authorization. Unimplemented views no longer expose invented metrics or sample rows.
- Checkout, payments, reservations, orders, tickets, scanning and payouts are explicitly disabled.
- Documentation and E2E expectations have been updated to represent real service boundaries.

## Remaining production work

| Area | State / blocker |
| --- | --- |
| Supabase project | User must create/configure project, set allowed email redirect URLs, apply migration, add credentials, and verify RLS with multiple real test users. |
| Vercel | Deployment environment variables and a redeploy remain user setup tasks. |
| Event authoring | Draft editor/update, up to three ticket tiers, private event-cover uploads, and submit-for-review RPC are implemented in code. The follow-up migration is not applied or tested against a Supabase project; moderator approval/rejection UI is still missing. |
| Saved events | Browser-local only; not synchronized across devices or tied to account. |
| Checkout and financials | Disabled pending approved marketplace-compatible payment provider and settlement model. |
| Scanner/admin | Access guards exist, but real operational actions and audit records do not. |
| Support and legal | No real contact channel, reviewed policies, deletion/retention operations or operational support process. |
| Operations | No monitoring, backups/recovery, abuse/rate-limit review, or live provider diagnostics. |
| Verification | Tests without project keys cannot validate real Supabase authentication, schema application, policies, or deployment behavior. |
| Dependency audit | `pnpm audit --prod` (pnpm 12.3.4) reports 31 advisories (1 critical, 2 high, 24 moderate, 4 low); reported paths include `shadcn`. Assess deployed-runtime exposure, resolve applicable findings, and rerun before launch. |
| Curated event imagery | All 12 categories have distinct local Unsplash event images with responsive 1280px, 1920px, and 3840x2160 JPEG variants. Organizer covers are private Supabase Storage objects; verify their access policy with real anonymous, owner, and unrelated-user accounts. |

Do not announce Eventia as fully production-ready until the project setup, migration/RLS verification, remaining workflows, operational policies, and payment decision are complete.
